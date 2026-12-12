import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Box, Text, useApp, useFocusManager, useInput } from 'ink'
import { ThemeProvider } from '@inkjs/ui'
import customTheme from './utils/customTheme.js'
import { updateConfig } from './utils/config.js'
import useTerminalSize from './hooks/useTerminalSize.js'
import { PlayerProvider, usePlayer } from './player/PlayerProvider.js'
import Auth from './components/auth.js'
import Language from './components/language.js'
import Greeting from './components/Greeting.js'
import Menu, { MENU_ITEMS } from './components/menu.js'
import List from './components/list.js'
import Simulation from './components/simulation.js'
import Toggleable from './components/Toggleable.js'
import Progress from './components/progress.js'
import Playback from './components/playback.js'
import HelpBox from './components/helpBox.js'

const MIN_COLUMNS = 80
const MIN_ROWS = 20
const FIXED_ROWS = 9

function Message({ children, onKey }) {
	useInput(() => onKey?.())
	return (
		<Box padding={2} flexDirection='column'>
			{children}
		</Box>
	)
}

function Main({ api, config }) {
	const { exit } = useApp()
	const { focus } = useFocusManager()
	const { player, state } = usePlayer()
	const { columns, rows } = useTerminalSize()

	const [username, setUsername] = useState(config.username)
	const [library, setLibrary] = useState({ playlists: [], albums: [], charts: [] })
	const [libraryLoading, setLibraryLoading] = useState(true)
	const [category, setCategory] = useState('playlists')
	const [menuSelected, setMenuSelected] = useState('playlists')
	const [listSelected, setListSelected] = useState(null)
	const [source, setSource] = useState({ kind: 'playlist', id: null, title: '', songs: [], loading: true })
	const [panel, setPanel] = useState({ tab: null, nonce: 0 })
	const [typing, setTyping] = useState(false)
	const [showHelp, setShowHelp] = useState(false)
	const [fatal, setFatal] = useState(null)
	const [loadError, setLoadError] = useState(null)
	const highlightRef = useRef(null)

	const onHighlight = useCallback((owner, highlight) => {
		if (highlight) highlightRef.current = { owner, ...highlight }
		else if (highlightRef.current?.owner === owner) highlightRef.current = null
	}, [])

	const onError = useCallback(
		(error) => {
			if (error?.code === 'AUTH') setFatal(error.message)
			else if (error?.message) player.notice(error.message, 5000)
		},
		[player]
	)

	const openCollection = useCallback(
		(kind, item) => {
			setListSelected(item.id)
			setSource({ kind, id: item.id, title: item.name, songs: [], loading: true })
			const load = kind === 'album' ? api.album : api.playlist
			load(item.id)
				.then((res) =>
					setSource((s) =>
						s.id === item.id ? { ...s, title: res.name || s.title, songs: res.songs, loading: false } : s
					)
				)
				.catch((error) => {
					setSource((s) => (s.id === item.id ? { ...s, loading: false } : s))
					onError(error)
				})
		},
		[api, onError]
	)

	useEffect(() => {
		let alive = true
		api
			.profile()
			.then((profile) => {
				if (!alive || !profile) return
				setUsername(profile.username)
				updateConfig({ userId: profile.userId, username: profile.username })
			})
			.catch(onError)
		player.init()
		api
			.modules(config.languages?.length ? config.languages : ['english'])
			.then((lib) => {
				if (!alive) return
				setLibrary(lib)
				if (lib.playlists[0]) openCollection('playlist', lib.playlists[0])
			})
			.catch((error) => {
				if (!alive) return
				setLoadError(error?.message || 'Could not load your library')
				setSource((s) => ({ ...s, loading: false }))
				onError(error)
			})
			.finally(() => alive && setLibraryLoading(false))
		if (player.getState().current && player.getState().status === 'paused') {
			player.notice('Press space to resume where you left off', 6000)
		}
		return () => {
			alive = false
		}
	}, [])

	const onMenu = (id) => {
		setMenuSelected(id)
		if (id === 'liked' || id === 'recent') {
			setSource({
				kind: id,
				id,
				title: id === 'liked' ? 'Liked Songs' : 'Recently Played',
				songs: [],
				loading: false,
			})
			focus('simulation')
		} else {
			setCategory(id)
			focus('list')
		}
	}

	const onListSelect = (item) => {
		openCollection(category === 'albums' ? 'album' : 'playlist', item)
		focus('simulation')
	}

	const onOpenAlbum = (album) => {
		openCollection('album', album)
		focus('simulation')
	}

	if (fatal) {
		return (
			<Message onKey={exit}>
				<Text color='red'>{fatal}</Text>
				<Text dimColor>Press any key to exit.</Text>
			</Message>
		)
	}
	if (columns < MIN_COLUMNS || rows < MIN_ROWS) {
		return (
			<Message>
				<Text>
					Terminal too small ({columns}x{rows}). Sparklines needs at least {MIN_COLUMNS}x{MIN_ROWS}.
				</Text>
			</Message>
		)
	}

	const songs =
		source.kind === 'liked' ? state.liked : source.kind === 'recent' ? state.recent : source.songs

	const inner = columns - 4
	const panelHeight = rows - FIXED_ROWS
	const open = Boolean(panel.tab)
	const leftWidth = Math.floor(inner * (open ? 0.34 : 0.38))
	const rightWidth = open ? Math.floor(inner * 0.33) : 0
	const middleWidth = inner - leftWidth - rightWidth
	const listHeight = Math.max(3, panelHeight - (MENU_ITEMS.length + 2))

	const chips = [
		state.shuffle && 'shuffle',
		state.repeat !== 'off' && `repeat ${state.repeat}`,
		state.autoplay && 'autoplay',
		state.speed !== 1 && `${state.speed.toFixed(1)}x`,
		state.muted ? 'muted' : `vol ${state.volume}%`,
	]
		.filter(Boolean)
		.join(' · ')

	return (
		<Box flexDirection='column' width={columns} height={rows - 1} paddingX={2} paddingY={1}>
			<Greeting username={username} notice={state.notice} chips={chips} width={inner} />
			{showHelp ? (
				<HelpBox width={inner} height={panelHeight} />
			) : (
				<Box flexDirection='row' height={panelHeight}>
					<Box flexDirection='column' width={leftWidth}>
						<Menu id='menu' width={leftWidth} selected={menuSelected} returnValue={onMenu} />
						<List
							id='list'
							width={leftWidth}
							height={listHeight}
							category={category}
							library={library}
							loading={libraryLoading}
							selectedId={listSelected}
							onSelect={onListSelect}
						/>
					</Box>
					<Simulation
						id='simulation'
						width={middleWidth}
						height={panelHeight}
						source={source}
						songs={songs}
						errorText={loadError}
						onHighlight={onHighlight}
					/>
					{open && (
						<Toggleable
							id='toggleable'
							tab={panel.tab}
							nonce={panel.nonce}
							width={rightWidth}
							height={panelHeight}
							api={api}
							onTyping={setTyping}
							onHighlight={onHighlight}
							onOpenAlbum={onOpenAlbum}
							onError={onError}
						/>
					)}
				</Box>
			)}
			<Progress />
			<Playback
				highlightRef={highlightRef}
				typing={typing}
				panelTab={panel.tab}
				setPanel={setPanel}
				helpOpen={showHelp}
				toggleHelp={() => setShowHelp((v) => !v)}
				closeHelp={() => setShowHelp(false)}
			/>
		</Box>
	)
}

export default function App({ login, register, runtime }) {
	const [showAuth, setShowAuth] = useState(true)

	if (register || login) {
		return (
			<ThemeProvider theme={customTheme}>
				<Box flexDirection='column' borderDimColor width={Infinity} padding={2} height='100%'>
					<Box
						borderStyle='round'
						flexDirection='column'
						borderDimColor
						padding={2}
						borderColor='#c69a67'
						width='100%'
						height='100%'
						alignItems='center'
					>
						{showAuth ? (
							<Auth
								handleMenu={login ? 'login' : 'register'}
								setShowAuth={(bool) => setShowAuth(bool)}
							/>
						) : (
							<Language />
						)}
					</Box>
				</Box>
			</ThemeProvider>
		)
	}

	return (
		<ThemeProvider theme={customTheme}>
			<PlayerProvider player={runtime.player}>
				<Main api={runtime.api} config={runtime.config} />
			</PlayerProvider>
		</ThemeProvider>
	)
}
