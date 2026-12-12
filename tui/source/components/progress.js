import React, { useEffect, useState } from 'react'
import { ProgressBar } from '@inkjs/ui'
import { Box, Text } from 'ink'
import figures from 'figures'
import Gradient from 'ink-gradient'
import { firstArtist, formatTime, shortTitle } from '../utils/songs.js'
import { usePlayer } from '../player/PlayerProvider.js'

// Long titles scroll like in v1, short ones stand still.
function useMarquee(text, size) {
	const [offset, setOffset] = useState(0)
	useEffect(() => {
		setOffset(0)
		if (text.length <= size) return
		const timer = setInterval(() => setOffset((o) => (o + 1) % (text.length + 3)), 500)
		return () => clearInterval(timer)
	}, [text, size])
	if (text.length <= size) return text
	const loop = `${text}   `
	return (loop + loop).slice(offset, offset + size)
}

const ICON = {
	playing: figures.play,
	paused: '‖',
	loading: figures.ellipsis,
	ended: figures.squareSmallFilled,
}

const Progress = () => {
	const { state } = usePlayer()
	const { current, status, position, duration } = state
	const title = current
		? [
				shortTitle(current.name),
				firstArtist(current.artist) || 'unknown',
				shortTitle(current.album) || 'unknown',
				state.likedIds.has(current.id) ? '♥' : '',
			]
				.filter(Boolean)
				.join(' - ')
		: ''
	const scrolling = useMarquee(title, 40)
	const total = duration || current?.duration || 0
	const percent = total ? Math.min(100, Math.floor((position / total) * 100)) : 0

	return (
		<>
			<Box flexDirection='row' justifyContent='space-between'>
				<Box marginLeft={2} marginTop={1}>
					<Gradient name='morning'>
						<Text>
							{current ? `${ICON[status] || ''} ${scrolling}` : 'Not Playing'}
						</Text>
					</Gradient>
				</Box>
				<Box marginRight={2} marginTop={1}>
					<Gradient name='morning'>
						<Text>
							{formatTime(position)} - {formatTime(total)} - {`(${percent}%)`}
						</Text>
					</Gradient>
				</Box>
			</Box>
			<Box borderDimColor borderStyle='round'>
				<ProgressBar value={percent} />
			</Box>
		</>
	)
}

export default Progress
