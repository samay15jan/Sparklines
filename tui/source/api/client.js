import axios from 'axios'
import { normalizeAlbum, normalizeSong, normalizeSongs, toStored } from '../utils/songs.js'

export class ApiError extends Error {
	constructor(message, { status, code } = {}) {
		super(message)
		this.name = 'ApiError'
		this.status = status
		this.code = code // 'AUTH' | 'NETWORK' | 'SERVER'
	}
}

function toApiError(error) {
	const status = error?.response?.status
	const message = error?.response?.data?.message || error?.message || 'Request failed'
	if (status === 401 || (status === 404 && /user not found/i.test(message))) {
		return new ApiError('Your session expired. Run `sparklines-tui --login`.', {
			status,
			code: 'AUTH',
		})
	}
	if (!error?.response) {
		return new ApiError(`Can't reach Sparklines (${error?.code || message})`, {
			code: 'NETWORK',
		})
	}
	return new ApiError(message, { status, code: 'SERVER' })
}

// All backend calls in one place. Nothing in here calls process.exit(): the UI
// decides what a failure means.
export function createApi({ baseUrl, apiKey, userId, timeout = 15000 }) {
	const http = axios.create({
		baseURL: baseUrl,
		timeout,
		headers: { Authorization: `Bearer ${apiKey}` },
	})
	// The /user/* routes read the user from this header, not from the body.
	if (userId) http.defaults.headers.common.userid = userId

	const call = async (method, url, { params, data } = {}) => {
		try {
			const res = await http.request({ method, url, params, data })
			return res.data?.data
		} catch (error) {
			throw toApiError(error)
		}
	}

	return {
		setUserId(id) {
			http.defaults.headers.common.userid = id
		},

		profile: () => call('get', '/user/profile'),

		async modules(languages = ['english']) {
			const data = await call('get', '/modules', {
				params: { language: languages.join(',').toLowerCase() },
			})
			return {
				playlists: (data?.playlists || []).map((p) => ({ id: p.id, name: p.title || p.name })),
				albums: (data?.albums || []).map((a) => ({ id: a.id, name: a.name || a.title })),
				charts: (data?.charts || []).map((c) => ({ id: c.id, name: c.title || c.name })),
			}
		},

		async playlist(id) {
			const data = await call('get', '/playlists', { params: { id } })
			return { name: data?.name || data?.title, songs: normalizeSongs(data?.songs) }
		},

		async album(id) {
			const data = await call('get', '/albums', { params: { id } })
			return { name: data?.name || data?.title, songs: normalizeSongs(data?.songs) }
		},

		async song(id) {
			const data = await call('get', '/songs', { params: { id } })
			return normalizeSong(Array.isArray(data) ? data[0] : data)
		},

		async searchSongs(query, limit = 20) {
			const data = await call('get', '/search/songs', { params: { query, page: 1, limit } })
			return normalizeSongs(data?.results)
		},

		async searchAlbums(query, limit = 20) {
			const data = await call('get', '/search/albums', { params: { query, page: 1, limit } })
			return (data?.results || []).map(normalizeAlbum).filter(Boolean)
		},

		// Plain (untimed) lyrics from the backend; '' when it has none.
		async lyrics(song) {
			const data = await call('get', '/lyrics', {
				params: {
					songName: song.name,
					artistName: song.artist.split(', ')[0],
					albumName: song.album || '',
					duration: String(Math.round(song.duration || 0)),
				},
			})
			return typeof data?.lyrics === 'string' ? data.lyrics : ''
		},

		async recommendations(id) {
			const data = await call('get', '/songs/recommendations', { params: { id } })
			return normalizeSongs(data).map((song) => ({ ...song, auto: true }))
		},

		// The backend returns the full list for any `action` other than add/remove,
		// so 'get' is a read. Liked is stored oldest-first, so flip it.
		async liked() {
			const data = await call('post', '/user/updateLikedMusic', { data: { action: 'get' } })
			return normalizeSongs(data).reverse()
		},
		setLiked: (song, add) =>
			call('post', '/user/updateLikedMusic', {
				data: { action: add ? 'add' : 'remove', data: toStored(song) },
			}),

		// Recently played is stored newest-first already.
		async recent() {
			const data = await call('post', '/user/updateRecentlyPlayed', { data: { action: 'get' } })
			return normalizeSongs(data)
		},
		addRecent: (song) =>
			call('post', '/user/updateRecentlyPlayed', {
				data: { action: 'add', data: toStored(song) },
			}),
	}
}
