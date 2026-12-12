import { EventEmitter } from 'node:events'
import { normalizeSong, normalizeSongs } from '../utils/songs.js'

const HISTORY_LIMIT = 50
const SAVED_QUEUE_LIMIT = 100
const REPEAT_MODES = ['off', 'all', 'one']

export class Player extends EventEmitter {
	constructor({
		mpv,
		api,
		saved = null,
		saveState = () => {},
		random = Math.random,
		recentDelay = 3000,
		noticeMs = 3500,
	}) {
		super()
		this.mpv = mpv
		this.api = api
		this._saveState = saveState
		this._random = random
		this._recentDelay = recentDelay
		this._noticeMs = noticeMs

		this._seq = 0
		this._loaded = false
		this._pos = 0
		this._resumeAt = 0
		this._fails = 0
		this._refreshed = new Set()
		this._recsPromise = null
		this._recsFor = null
		this._prefetchedFor = null
		this._timers = { save: null, recent: null, notice: null }
		this._destroyed = false

		this._s = {
			current: null,
			queue: [],
			history: [],
			context: [],
			status: 'idle', // idle | loading | playing | paused | ended
			position: 0,
			duration: 0,
			volume: mpv.volume ?? 80,
			muted: Boolean(mpv.mute),
			speed: 1,
			shuffle: false,
			repeat: 'off',
			autoplay: true,
			liked: [],
			likedIds: new Set(),
			recent: [],
			fetchingRecs: false,
			notice: null,
		}
		if (saved) this._restore(saved)

		mpv.on('property', (name, value) => this._onProperty(name, value))
		mpv.on('file-loaded', () => this._onFileLoaded())
		mpv.on('end-file', (info) => this._onEndFile(info))
	}


	getState = () => this._s
	getPosition = () => this._pos || 0
	subscribe = (fn) => {
		this.on('change', fn)
		return () => this.off('change', fn)
	}

	_set(patch) {
		if (this._destroyed) return
		const next = { ...this._s, ...patch }
		if (patch.liked) next.likedIds = new Set(patch.liked.map((s) => s.id))
		this._s = next
		this.emit('change')
	}

	notice(text, ms = this._noticeMs) {
		clearTimeout(this._timers.notice)
		this._set({ notice: text })
		this._timers.notice = setTimeout(() => this._set({ notice: null }), ms)
		this._timers.notice.unref?.()
	}

	_restore(saved) {
		const current = normalizeSong(saved.current)
		this._s = {
			...this._s,
			current,
			queue: normalizeSongs(saved.queue),
			history: normalizeSongs(saved.history),
			context: [],
			status: current ? 'paused' : 'idle', // never autoplay on launch
			position: Number(saved.position) || 0,
			duration: current?.duration || 0,
			volume: Number(saved.volume) || this._s.volume,
			muted: Boolean(saved.muted),
			shuffle: Boolean(saved.shuffle),
			repeat: REPEAT_MODES.includes(saved.repeat) ? saved.repeat : 'off',
			autoplay: saved.autoplay !== false,
		}
		this._pos = this._s.position
	}

	// Library (liked + recently played) comes from the backend.
	async init() {
		const [liked, recent] = await Promise.allSettled([this.api.liked(), this.api.recent()])
		if (liked.status === 'fulfilled') this._set({ liked: liked.value })
		if (recent.status === 'fulfilled') this._set({ recent: recent.value })
		if (liked.status === 'rejected' && recent.status === 'rejected') {
			this.notice("Couldn't load your library")
			return liked.reason
		}
	}

	async _load(song, { startAt = 0, refresh = false } = {}) {
		const seq = ++this._seq
		this._loaded = false
		clearTimeout(this._timers.recent)
		this._resumeAt = startAt
		this._pos = startAt
		this._set({
			current: song,
			status: 'loading',
			position: Math.floor(startAt),
			duration: song.duration || 0,
		})

		let target = song
		try {
			if (!target.stream || refresh) {
				const fresh = await this.api.song(song.id)
				if (seq !== this._seq) return
				target = { ...song, ...fresh, auto: song.auto }
			}
		} catch (error) {
			if (seq !== this._seq) return
			return this._failed(song, error)
		}
		if (!target.stream) return this._failed(song, new Error('no stream'))

		if (target !== song) this._set({ current: target })
		try {
			await this.mpv.setPause(false)
			await this.mpv.loadfile(target.stream)
			if (seq !== this._seq) return
		} catch (error) {
			if (seq !== this._seq) return
			return this._failed(song, error)
		}
		this._scheduleSave()
		this._prefetchRecs()
	}

	_failed(song, error) {
		this._loaded = false
		this._fails += 1
		this.notice(`Can't play "${song.name}"`)
		if (this._fails >= 3) {
			this._fails = 0
			this._set({ status: 'paused' })
			return
		}
		return this._advance({ auto: true })
	}

	_onFileLoaded() {
		this._loaded = true
		this._fails = 0
		this._set({ status: 'playing' })
		if (this._resumeAt > 1) {
			this.mpv.seekAbsolute(this._resumeAt)
			this._resumeAt = 0
		}
		const song = this._s.current
		clearTimeout(this._timers.recent)
		this._timers.recent = setTimeout(() => this._recordRecent(song), this._recentDelay)
		this._timers.recent.unref?.()
	}

	_recordRecent(song) {
		if (this._destroyed || this._s.current?.id !== song.id) return
		const recent = [song, ...this._s.recent.filter((s) => s.id !== song.id)].slice(0, 50)
		this._set({ recent })
		this.api.addRecent(song).catch(() => {})
	}

	_onEndFile({ reason, entryId }) {
		if (entryId !== undefined && this.mpv.entryId !== undefined && entryId !== this.mpv.entryId) return
		if (reason === 'eof') {
			this._loaded = false
			this._onEnded()
		} else if (reason === 'error') {
			this._loaded = false
			const song = this._s.current
			if (!song) return
			if (!this._refreshed.has(song.id)) {
				this._refreshed.add(song.id)
				return this._load(song, { refresh: true, startAt: this._pos })
			}
			this._failed(song, new Error('playback error'))
		}
	}

	_onEnded() {
		if (this._s.repeat === 'one') return this._load(this._s.current)
		return this._advance({ auto: true })
	}

	_onProperty(name, value) {
		switch (name) {
			case 'time-pos': {
				if (typeof value !== 'number' || this._s.status === 'loading') return
				this._pos = value
				const sec = Math.floor(value)
				if (sec !== this._s.position) {
					this._set({ position: sec })
					if (sec % 5 === 0) this._scheduleSave()
				}
				break
			}
			case 'duration':
				if (typeof value === 'number' && value > 0) this._set({ duration: value })
				break
			case 'pause':
				if (this._loaded) this._set({ status: value ? 'paused' : 'playing' })
				break
			case 'volume':
				if (typeof value === 'number') this._set({ volume: Math.round(value) })
				break
			case 'mute':
				this._set({ muted: Boolean(value) })
				break
			case 'speed':
				if (typeof value === 'number') this._set({ speed: value })
				break
		}
	}

	_takeNext() {
		const { queue, shuffle } = this._s
		if (!queue.length) return null
		const index = shuffle ? Math.floor(this._random() * queue.length) : 0
		this._set({ queue: queue.filter((_, i) => i !== index) })
		return queue[index]
	}

	_pushHistory(song) {
		if (!song) return this._s.history
		return [...this._s.history, song].slice(-HISTORY_LIMIT)
	}

	async _advance({ auto = false } = {}) {
		const current = this._s.current
		let next = this._takeNext()

		if (!next && this._s.repeat === 'all' && this._s.context.length) {
			const pool = [...this._s.context]
			const index = this._s.shuffle ? Math.floor(this._random() * pool.length) : 0
			next = pool.splice(index, 1)[0]
			this._set({ queue: pool })
		}

		if (!next && this._s.autoplay && current) {
			await this._recs(current)
			if (this._s.current?.id !== current.id) return
			next = this._takeNext()
		}

		if (!next) {
			this._set({ status: 'ended' })
			this.notice(auto ? 'End of queue' : 'Nothing up next')
			return
		}
		this._set({ history: this._pushHistory(current) })
		return this._load(next)
	}

	// Fetch recommendations for `song` and queue the ones not heard recently.
	_recs(song) {
		if (this._recsPromise && this._recsFor === song.id) return this._recsPromise
		this._recsFor = song.id
		this._set({ fetchingRecs: true })
		const promise = (this._recsPromise = this.api
			.recommendations(song.id)
			.then((list) => {
				if (this._s.current?.id !== song.id) return
				const seen = new Set([
					song.id,
					...this._s.history.map((s) => s.id),
					...this._s.queue.map((s) => s.id),
				])
				const fresh = []
				for (const item of list) {
					if (!seen.has(item.id)) {
						seen.add(item.id)
						fresh.push(item)
					}
				}
				if (fresh.length) this._set({ queue: [...this._s.queue, ...fresh] })
			})
			.catch(() => {})
			.finally(() => {
				if (this._recsPromise === promise) {
					this._recsPromise = null
					this._set({ fetchingRecs: false })
				}
			}))
		return promise
	}

	// Look ahead so the queue already shows what autoplay will play.
	_prefetchRecs() {
		const { current, queue, autoplay } = this._s
		if (!autoplay || !current || queue.length > 0) return
		if (this._prefetchedFor === current.id) return
		this._prefetchedFor = current.id
		this._recs(current)
	}

	// ---- public actions -------------------------------------------------

	// Play list[index]; the rest of the list becomes the queue.
	playFrom(list, index = 0) {
		const song = list[index]
		if (!song) return
		const { current, shuffle } = this._s
		const rest = shuffle ? list.filter((_, i) => i !== index) : list.slice(index + 1)
		this._set({
			history: current && current.id !== song.id ? this._pushHistory(current) : this._s.history,
			queue: rest,
			context: list,
		})
		this._refreshed.delete(song.id)
		return this._load(song)
	}

	enqueue(song) {
		if (!this._s.current) return this.playFrom([song], 0)
		this._set({ queue: [...this._s.queue, song] })
		this.notice(`Added to queue: ${song.name}`)
		this._scheduleSave()
	}

	playNext(song) {
		if (!this._s.current) return this.playFrom([song], 0)
		this._set({ queue: [song, ...this._s.queue] })
		this.notice(`Playing next: ${song.name}`)
		this._scheduleSave()
	}

	jumpTo(index) {
		const song = this._s.queue[index]
		if (!song) return
		this._set({
			history: this._pushHistory(this._s.current),
			queue: this._s.queue.slice(index + 1),
		})
		return this._load(song)
	}

	removeFromQueue(index) {
		this._set({ queue: this._s.queue.filter((_, i) => i !== index) })
		this._scheduleSave()
	}

	clearQueue() {
		this._set({ queue: [] })
		this.notice('Queue cleared')
		this._scheduleSave()
	}

	next() {
		if (!this._s.current) return
		return this._advance({ auto: false })
	}

	prev() {
		const { current, history, position } = this._s
		if (!current) return
		// like every player: within the first seconds go back, later restart
		if (history.length === 0 || (this._loaded && position > 3)) {
			if (this._loaded) return this.mpv.seekAbsolute(0)
			return this._load(current)
		}
		const previous = history[history.length - 1]
		this._set({ history: history.slice(0, -1), queue: [current, ...this._s.queue] })
		return this._load(previous)
	}

	togglePause() {
		const { current, status, position } = this._s
		if (!current || status === 'loading') return
		if (!this._loaded) {
			// resumed-from-disk or finished: (re)start the song
			return this._load(current, { startAt: status === 'ended' ? 0 : position })
		}
		return this.mpv.cyclePause()
	}

	seekBy(seconds) {
		if (this._loaded) return this.mpv.seekRelative(seconds)
	}
	volumeBy(delta) {
		return this.mpv.addVolume(delta)
	}
	toggleMute() {
		return this.mpv.cycleMute()
	}
	speedBy(delta) {
		return this.mpv.addSpeed(delta)
	}

	toggleShuffle() {
		const shuffle = !this._s.shuffle
		this._set({ shuffle })
		this.notice(`Shuffle ${shuffle ? 'on' : 'off'}`)
		this._scheduleSave()
	}

	cycleRepeat() {
		const repeat = REPEAT_MODES[(REPEAT_MODES.indexOf(this._s.repeat) + 1) % REPEAT_MODES.length]
		this._set({ repeat })
		this.notice(`Repeat ${repeat}`)
		this._scheduleSave()
	}

	toggleAutoplay() {
		const autoplay = !this._s.autoplay
		this._set({ autoplay })
		this.notice(`Autoplay ${autoplay ? 'on' : 'off'}`)
		if (autoplay) this._prefetchRecs()
		this._scheduleSave()
	}

	async toggleLike(song = this._s.current) {
		if (!song) return
		const wasLiked = this._s.likedIds.has(song.id)
		const before = this._s.liked
		this._set({
			liked: wasLiked ? before.filter((s) => s.id !== song.id) : [song, ...before],
		})
		this.notice(wasLiked ? 'Removed from Liked Songs' : 'Added to Liked Songs')
		try {
			await this.api.setLiked(song, !wasLiked)
		} catch (error) {
			this._set({ liked: before })
			this.notice(`Couldn't update likes: ${error.message}`)
		}
	}

	// ---- persistence ----------------------------------------------------

	snapshot() {
		const s = this._s
		return {
			current: s.current,
			position: Math.floor(this._pos || s.position),
			queue: s.queue.slice(0, SAVED_QUEUE_LIMIT),
			history: s.history.slice(-30),
			volume: s.volume,
			muted: s.muted,
			shuffle: s.shuffle,
			repeat: s.repeat,
			autoplay: s.autoplay,
		}
	}

	_scheduleSave() {
		if (this._timers.save || this._destroyed) return
		this._timers.save = setTimeout(() => {
			this._timers.save = null
			this._saveState(this.snapshot())
		}, 800)
		this._timers.save.unref?.()
	}

	// Called on exit: write the resume state synchronously and stop mpv.
	destroy() {
		if (this._destroyed) return
		for (const t of Object.values(this._timers)) clearTimeout(t)
		this._saveState(this.snapshot())
		this._destroyed = true
		this.mpv.killSync?.()
		this.removeAllListeners()
	}
}
