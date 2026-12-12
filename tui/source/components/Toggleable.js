import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Box, Text, useFocus, useInput } from 'ink'
import Gradient from 'ink-gradient'
import figures from 'figures'
import ListBox, { Frame } from './ListBox.js'
import SearchInput from './SearchInput.js'
import { colors, hexColors } from '../utils/colors.js'
import { firstArtist, songLabel } from '../utils/songs.js'
import { usePlayer } from '../player/PlayerProvider.js'
import LyricsView from './LyricsView.js'

// Right-hand panel with three tabs, switched with ctrl+k / ctrl+l / ctrl+q:
//   [✘] search   ● lyrics (coming soon)   ▲ queue
const TABS = ['search', 'lyrics', 'queue']
const GLYPH = { search: figures.cross, lyrics: figures.bullet, queue: figures.triangleUp }

const TabStrip = ({ tab }) => (
	<Gradient name='morning'>
		<Text bold>
			{hexColors.primary(
				' ' + TABS.map((t) => (t === tab ? `[${GLYPH[t]}]` : GLYPH[t])).join(' | ') + ' '
			)}
		</Text>
	</Gradient>
)

const Toggleable = ({ id, tab, nonce, width, height, api, onTyping, onHighlight, onOpenAlbum, onError }) => {
	const { isFocused } = useFocus({ id })
	const { player, state } = usePlayer()
	const [inputOpen, setInputOpen] = useState(true)
	const [query, setQuery] = useState('')
	const [results, setResults] = useState({ query: '', songs: [], albums: [] })
	const [type, setType] = useState('songs') // 'songs' | 'albums'
	const [loading, setLoading] = useState(false)
	const [error, setError] = useState(null)
	const seq = useRef(0)

	// ctrl+k always lands on a fresh, focused input
	useEffect(() => {
		if (tab === 'search') setInputOpen(true)
	}, [nonce])

	const typing = isFocused && tab === 'search' && inputOpen
	useEffect(() => onTyping(typing), [typing])
	useEffect(() => () => onTyping(false), [])

	async function runSearch(text) {
		const q = text.trim()
		if (!q) return
		const mine = ++seq.current
		setLoading(true)
		setError(null)
		setInputOpen(false)
		const [songs, albums] = await Promise.allSettled([api.searchSongs(q), api.searchAlbums(q)])
		if (mine !== seq.current) return
		setLoading(false)
		if (songs.status === 'rejected' && albums.status === 'rejected') {
			setError(songs.reason?.message || 'Search failed')
			onError?.(songs.reason)
			return
		}
		const found = {
			query: q,
			songs: songs.status === 'fulfilled' ? songs.value : [],
			albums: albums.status === 'fulfilled' ? albums.value : [],
		}
		setResults(found)
		setType(found.songs.length || !found.albums.length ? 'songs' : 'albums')
	}

	useInput(
		(input, key) => {
			if (input === 't') setType((t) => (t === 'songs' ? 'albums' : 'songs'))
			else if (input === '/' || (key.ctrl && input === 'z')) setInputOpen(true)
		},
		{ isActive: isFocused && tab === 'search' && !inputOpen }
	)

	const searchItems = useMemo(
		() =>
			type === 'songs'
				? results.songs.map((song) => ({
					id: song.id,
					label: songLabel(song),
					song,
					tag: state.likedIds.has(song.id) ? '♥' : undefined,
					tagColor: colors.primary,
				}))
				: results.albums.map((album) => ({
					id: album.id,
					label: album.artist ? `${album.name} - ${firstArtist(album.artist)}` : album.name,
					album,
				})),
		[results, type, state.likedIds]
	)

	const queueItems = useMemo(
		() =>
			state.queue.map((song, i) => ({
				id: song.id,
				label: songLabel(song),
				song,
				meta: { queueIndex: i },
				tag: song.auto ? 'auto' : undefined,
				tagColor: colors.secondary,
			})),
		[state.queue]
	)

	const inner = height - 2 // inside the outer border
	const searchHeader = tab === 'search' ? (inputOpen ? 3 : 0) + (results.query ? 1 : 0) : 0
	const listHeight = Math.max(3, inner - (tab === 'queue' ? 1 : searchHeader))

	return (
		<Frame title='' right={<TabStrip tab={tab} />} focused={isFocused} width={width} height={height}>
			{tab === 'search' && (
				<>
					{inputOpen && (
						<SearchInput
							value={query}
							onChange={setQuery}
							onSubmit={runSearch}
							onCancel={() => results.query && setInputOpen(false)}
							isActive={typing}
							placeholder='Search songs & albums'
							maxChars={Math.max(8, width - 10)}
						/>
					)}
					{results.query ? (
						<Box paddingX={1} height={1}>
							<Text color={type === 'songs' ? colors.primary : undefined} dimColor={type !== 'songs'}>
								{`songs ${results.songs.length}`}
							</Text>
							<Text dimColor> | </Text>
							<Text color={type === 'albums' ? colors.primary : undefined} dimColor={type !== 'albums'}>
								{`albums ${results.albums.length}`}
							</Text>
							<Text dimColor>{'  (t to switch)'}</Text>
						</Box>
					) : null}
					{error ? (
						<Text color='red'> {error}</Text>
					) : (
						<ListBox
							id='search-results'
							title='Search Results'
							items={searchItems}
							rows={listHeight - 2}
							width={width - 2}
							height={listHeight}
							selectedId={type === 'songs' ? state.current?.id : null}
							loading={loading}
							emptyText={results.query ? 'No results' : 'Press / to search'}
							resetKey={`${results.query}:${type}`}
							focusable={false}
							focused={isFocused && !inputOpen}
							onHighlight={onHighlight}
							onSelect={(row, index) =>
								type === 'songs'
									? player.playFrom(results.songs, index)
									: onOpenAlbum(row.album)
							}
						/>
					)}
				</>
			)}
			{tab === 'queue' && (
				<>
					<Box paddingX={1} height={1}>
						<Text dimColor wrap='truncate-end'>
							{`Up next · ${state.queue.length}${state.autoplay ? ' · autoplay on' : ''}${state.fetchingRecs ? ' · finding songs…' : ''
								}`}
						</Text>
					</Box>
					<ListBox
						id='queue'
						title='Queue'
						items={queueItems}
						rows={listHeight - 2}
						width={width - 2}
						height={listHeight}
						emptyText={
							state.autoplay
								? 'Autoplay will pick songs for you'
								: 'Queue is empty - press a on a song'
						}
						focusable={false}
						focused={isFocused}
						onHighlight={onHighlight}
						onSelect={(row, index) => player.jumpTo(index)}
					/>
				</>
			)}
			{tab === 'lyrics' && (
				<>
					<Box paddingX={1} height={1}>
						<Text dimColor wrap='truncate-end'>
							{`Status · ${state.current ? songLabel(state.current) : 'No song playing'}`}
						</Text>
					</Box>
					<LyricsView api={api} width={width} rows={inner} focused={isFocused} titled='Lyrics' height={height} />
				</>
			)}
		</Frame>
	)
}

export default Toggleable
