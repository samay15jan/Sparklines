import React, { useEffect, useMemo, useState } from 'react'
import { Box, Text, useInput } from 'ink'
import { Spinner } from '@inkjs/ui'
import { colors } from '../utils/colors.js'
import { fetchLyrics } from '../lyrics/fetch.js'
import { lineAt } from '../lyrics/lrc.js'
import { shortTitle } from '../utils/songs.js'
import { usePlayer } from '../player/PlayerProvider.js'
import { Frame } from './ListBox.js'

const cache = new Map() // song id -> lyrics result (errors are not cached)

function useLyrics(song, api) {
	const [result, setResult] = useState(null)
	const id = song?.id
	useEffect(() => {
		if (!song) return setResult(null)
		const hit = cache.get(id)
		if (hit) return setResult(hit)
		setResult(null)
		let alive = true
		fetchLyrics(song, api).then((res) => {
			if (res.kind !== 'error') {
				cache.set(id, res)
				if (cache.size > 60) cache.delete(cache.keys().next().value)
			}
			if (alive) setResult(res)
		})
		return () => {
			alive = false
		}
	}, [id])
	return result
}

// Word-wrap one lyric line into rows of at most `width` characters.
function wrap(text, width) {
	if (!text) return ['♪']
	const rows = []
	let row = ''
	for (const word of text.split(/\s+/)) {
		let w = word
		while (w.length > width) {
			if (row) rows.push(row)
			rows.push(w.slice(0, width))
			w = w.slice(width)
			row = ''
		}
		if (!row) row = w
		else if (row.length + 1 + w.length <= width) row += ` ${w}`
		else {
			rows.push(row)
			row = w
		}
	}
	if (row) rows.push(row)
	return rows
}

const Centered = ({ children }) => (
	<Box flexGrow={1} justifyContent='center' alignItems='center' paddingX={1}>
		{children}
	</Box>
)

// Timed lyrics follow the song; plain lyrics scroll with ↑ / ↓.
export default function LyricsView({ api, width, rows, focused, titled, height }) {
	const { player, state } = usePlayer()
	const song = state.current
	const lyrics = useLyrics(song, api)
	const textWidth = Math.max(8, width - 4)
	const area = Math.max(1, rows - 1) // one row for the song title
	const [active, setActive] = useState(-1)
	const [scroll, setScroll] = useState(0)

	const synced = lyrics?.kind === 'synced'
	useEffect(() => {
		setScroll(0)
		setActive(-1)
	}, [song?.id])

	// ~7 checks a second is plenty for line-by-line lyrics
	useEffect(() => {
		if (!synced) return undefined
		const tick = () => setActive(lineAt(lyrics.lines, player.getPosition() + 0.15))
		tick()
		const timer = setInterval(tick, 150)
		return () => clearInterval(timer)
	}, [synced, lyrics])

	const wrapped = useMemo(() => {
		if (lyrics?.kind === 'synced') {
			const out = []
			lyrics.lines.forEach((line, index) => {
				for (const text of wrap(line.text, textWidth)) out.push({ text, index })
			})
			return out
		}
		if (lyrics?.kind === 'plain') {
			return lyrics.text.split(/\r?\n/).flatMap((l) => wrap(l.trim(), textWidth).map((text) => ({ text: l.trim() ? text : '', index: -1 })))
		}
		return []
	}, [lyrics, textWidth])

	const maxScroll = Math.max(0, wrapped.length - area)
	useInput(
		(input, key) => {
			if (key.upArrow) setScroll((s) => Math.max(0, s - 1))
			else if (key.downArrow) setScroll((s) => Math.min(maxScroll, s + 1))
			else if (key.pageUp) setScroll((s) => Math.max(0, s - area))
			else if (key.pageDown) setScroll((s) => Math.min(maxScroll, s + area))
		},
		{ isActive: focused && lyrics?.kind === 'plain' }
	)

	if (!song) {
		return (
			<Centered>
				<Text dimColor>Play a song to see its lyrics</Text>
			</Centered>
		)
	}
	const title = (
		<Box paddingX={1} height={1}>
			<Text dimColor wrap='truncate-end'>
				{`♪ ${shortTitle(song.name)}`}
			</Text>
		</Box>
	)
	if (!lyrics) {
		return (
			<>
				{title}
				<Centered>
					<Spinner type='dots' label='finding lyrics' />
				</Centered>
			</>
		)
	}
	if (lyrics.kind !== 'synced' && lyrics.kind !== 'plain') {
		const text =
			lyrics.kind === 'instrumental'
				? 'Instrumental'
				: lyrics.kind === 'error'
					? `${lyrics.message}. Play the song again to retry.`
					: 'No lyrics found for this song'
		return (
			<>
				{title}
				<Centered>
					<Text dimColor>{text}</Text>
				</Centered>
			</>
		)
	}

	let start = scroll
	if (synced) {
		const first = wrapped.findIndex((r) => r.index === Math.max(active, 0))
		start = Math.max(0, Math.min(maxScroll, first - Math.floor(area / 2) + 1))
	}
	const visible = wrapped.slice(start, start + area)
	return (
		<Frame title={`${titled}`} focused={focused} width={width - 2} height={height}>
			{visible.map((row, i) => {
				const current = synced && active >= 0 && row.index === active
				const past = synced && row.index < active
				return (
					<Box key={start + i} paddingX={1} height={1} justifyContent='center'>
						<Text
							bold={current}
							color={current ? colors.primary : undefined}
							dimColor={past}
							wrap='truncate-end'
						>
							{row.text}
						</Text>
					</Box>
				)
			})}
		</Frame>
	)
}
