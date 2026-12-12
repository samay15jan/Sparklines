import React, { useMemo } from 'react'
import ListBox from './ListBox.js'
import { songLabel } from '../utils/songs.js'
import { usePlayer } from '../player/PlayerProvider.js'
import { colors } from '../utils/colors.js'

// The middle pane: the songs of whatever is open (playlist, album, liked...).
const Simulation = ({ id, width, height, source, songs, errorText, onHighlight }) => {
	const { player, state } = usePlayer()
	const items = useMemo(
		() =>
			songs.map((song) => ({
				id: song.id,
				label: songLabel(song),
				song,
				tag: state.likedIds.has(song.id) ? '♥' : undefined,
				tagColor: colors.primary,
			})),
		[songs, state.likedIds]
	)

	const title = source.title ? `Simulation · ${source.title}` : 'Simulation'
	return (
		<ListBox
			id={id}
			title={title.length > width - 6 ? `${title.slice(0, width - 7)}…` : title}
			items={items}
			rows={height - 2}
			width={width}
			height={height}
			selectedId={state.current?.id}
			loading={source.loading}
			emptyText={
				errorText && source.kind === 'playlist'
					? `${errorText} - check your connection and restart`
					: source.kind === 'liked'
					? 'No liked songs yet - press l while a song plays'
					: source.kind === 'recent'
						? 'Nothing played yet'
						: 'No songs'
			}
			resetKey={`${source.kind}:${source.id}`}
			autoFocus
			onHighlight={onHighlight}
			onSelect={(row, index) => player.playFrom(songs, index)}
		/>
	)
}

export default Simulation
