
import axios from 'axios'
import { parseLrc } from './lrc.js'
import { firstArtist, shortTitle } from '../utils/songs.js'

const base = () => (process.env.SPARKLINES_LRCLIB || 'https://lrclib.net').replace(/\/+$/, '')
const headers = { 'User-Agent': 'sparklines-tui (https://github.com/samay15jan/sparklines)' }

function isEnglishLyrics(text) {
    if (!text) return false
    return !/[\u0A00-\u0A7F]/u.test(text)
}

async function lrclib(path, params) {
    const res = await axios.get(`${base()}/api/${path}`, {
        params,
        headers,
        timeout: 8000,
        validateStatus: (s) => s === 200 || s === 404,
    })
    return res.status === 200 ? res.data : null
}

export async function fetchLyrics(song, api) {
    const artist = firstArtist(song.artist)
    const clean = shortTitle(song.name)
    const duration = Math.round(Number(song.duration) || 0)
    let reachable = false
    let plain = ''

    const consider = (record) => {
        if (!record) return null
        if (record.instrumental) return { kind: 'instrumental' }

        const synced = record.syncedLyrics || ''
        if (synced && isEnglishLyrics(synced)) {
            const lines = parseLrc(synced)
            if (lines.length) return { kind: 'synced', lines }
        }

        const plainText = record.plainLyrics || ''
        if (!plain && isEnglishLyrics(plainText)) plain = plainText
        return null
    }

    const attempt = async (path, params) => {
        try {
            const data = await lrclib(path, params)
            reachable = true
            return data
        } catch {
            return null
        }
    }

    if (duration) {
        for (const track of new Set([song.name, clean])) {
            const hit = consider(await attempt('get', {
                track_name: track,
                artist_name: artist,
                album_name: song.album || '',
                duration,
            }))
            if (hit) return hit
        }
    }

    const found = await attempt('search', { track_name: clean, artist_name: artist })

    if (Array.isArray(found)) {
        const close = found.filter((r) => !duration || Math.abs((r.duration || 0) - duration) <= 8)
        close.sort((a, b) => Boolean(b.syncedLyrics) - Boolean(a.syncedLyrics))
        for (const record of close.slice(0, 5)) {
            const hit = consider(record)
            if (hit) return hit
        }
    }

    try {
        const text = await api.lyrics(song)
        if (text && isEnglishLyrics(text)) plain = text
    } catch {}

    if (plain.trim()) return { kind: 'plain', text: plain.trim() }
    if (!reachable) return { kind: 'error', message: "Can't reach the lyrics service" }
    return { kind: 'none' }
}
