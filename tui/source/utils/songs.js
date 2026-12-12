const ENTITIES = { '&quot;': '"', '&amp;': '&', '&#039;': "'", '&#39;': "'", '&lt;': '<', '&gt;': '>' }

export const decode = (text) =>
	typeof text === 'string'
		? text.replace(/&(quot|amp|lt|gt|#0?39);/g, (m) => ENTITIES[m])
		: ''

const lastLink = (images) => {
	if (Array.isArray(images)) {
		const last = images[images.length - 1]
		return last?.link || last?.url || ''
	}
	return typeof images === 'string' ? images : ''
}

export function pickStreamUrl(downloadUrl) {
	if (!Array.isArray(downloadUrl)) return null
	for (let i = downloadUrl.length - 1; i >= 0; i--) {
		if (downloadUrl[i]?.link) return downloadUrl[i].link
	}
	return null
}

const joinNames = (value) =>
	Array.isArray(value)
		? value.map((a) => a?.name).filter(Boolean).join(', ')
		: value

export function normalizeSong(raw) {
	if (!raw || !raw.id) return null
	const album =
		raw.album && typeof raw.album === 'object'
			? raw.album
			: { name: raw.album, id: raw.albumId }
	const artistId =
		raw.artistId ??
		(typeof raw.primaryArtistsId === 'string'
			? raw.primaryArtistsId.split(',')[0]
			: undefined)

	return {
		id: String(raw.id),
		name: decode(raw.name || raw.title || 'Unknown'),
		artist: decode(joinNames(raw.primaryArtists ?? raw.artist) || ''),
		artistId,
		album: decode(album?.name || ''),
		albumId: album?.id || raw.albumId,
		duration: Number(raw.duration) || 0,
		image: lastLink(raw.image),
		stream:
			pickStreamUrl(raw.downloadUrl) ||
			(typeof raw.stream === 'string' ? raw.stream : null),
		auto: Boolean(raw.auto),
	}
}

export const normalizeSongs = (list) =>
	(Array.isArray(list) ? list : []).map(normalizeSong).filter(Boolean)

export function normalizeAlbum(raw) {
	if (!raw || !raw.id) return null
	return {
		id: String(raw.id),
		name: decode(raw.name || raw.title || 'Unknown'),
		artist: decode(joinNames(raw.primaryArtists) || ''),
		songCount: Number(raw.songCount) || 0,
		image: lastLink(raw.image),
	}
}

export const toStored = (song) => ({
	id: song.id,
	image: song.image || undefined,
	name: song.name,
	artist: song.artist,
	artistId: song.artistId,
	album: song.album,
	albumId: song.albumId,
	duration: String(song.duration || 0),
})

export const shortTitle = (name = '') => name.split('(')[0].trim() || name
export const firstArtist = (artist = '') => artist.split(', ')[0]

export const songLabel = (song) => {
	const artist = firstArtist(song.artist)
	return artist ? `${shortTitle(song.name)} - ${artist}` : shortTitle(song.name)
}

export function formatTime(seconds) {
	const total = Math.max(0, Math.floor(Number(seconds) || 0))
	const h = String(Math.floor(total / 3600)).padStart(2, '0')
	const m = String(Math.floor((total % 3600) / 60)).padStart(2, '0')
	const s = String(total % 60).padStart(2, '0')
	return `${h}:${m}:${s}`
}
