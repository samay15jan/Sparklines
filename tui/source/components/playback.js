import { useApp, useFocusManager, useInput } from 'ink'
import { usePlayer } from '../player/PlayerProvider.js'

// Every global keyboard shortcut lives here. `l` likes the playing song; the
// list actions (L, a, A, d) apply to the row under the cursor.
const Playback = ({ highlightRef, typing, panelTab, setPanel, toggleHelp, helpOpen, closeHelp }) => {
	const { player } = usePlayer()
	const { focus } = useFocusManager()
	const { exit } = useApp()

	const openPanel = (tab) => {
		setPanel((p) => ({ tab, nonce: p.nonce + 1 }))
		focus('toggleable')
	}

	useInput((input, key) => {
		// focus + panel shortcuts work everywhere, even while typing a search
		if (key.ctrl) {
			if (input === 'a') return focus('menu')
			if (input === 's') return focus('list')
			if (input === 'd') return focus('simulation')
			if (input === 'f') return focus('toggleable')
			if (input === 'k') return openPanel('search')
			if (input === 'l') return openPanel('lyrics')
			if (input === 'q') return openPanel('queue')
			if (input === 'x') {
				setPanel((p) => ({ ...p, tab: null }))
				return focus('simulation')
			}
		}
		if (key.meta && input === 'h') return toggleHelp()
		if (typing) return

		if (key.escape) return helpOpen ? closeHelp() : undefined

		const highlight = highlightRef.current
		const song = highlight?.item?.song

		if (key.ctrl) {
			if (input === 'm') return player.toggleMute() // kept for v1 muscle memory
			if (key.rightArrow) return player.speedBy(0.2)
			if (key.leftArrow) return player.speedBy(-0.2)
			return
		}
		if (key.meta) return

		if (key.rightArrow) return player.seekBy(5)
		if (key.leftArrow) return player.seekBy(-5)

		switch (input) {
			case ' ':
				return player.togglePause()
			case 'n':
				return player.next()
			case 'p':
				return player.prev()
			case ']':
			case '+':
			case '=':
				return player.volumeBy(5)
			case '[':
			case '-':
				return player.volumeBy(-5)
			case 'm':
				return player.toggleMute()
			case 's':
				return player.toggleShuffle()
			case 'r':
				return player.cycleRepeat()
			case 'u':
				return player.toggleAutoplay()
			case 'l':
				return player.toggleLike() // the song that is playing
			case 'L':
				return song ? player.toggleLike(song) : player.notice('Move the cursor onto a song first')
			case 'a':
				return song ? player.enqueue(song) : player.notice('Move the cursor onto a song first')
			case 'A':
				return song ? player.playNext(song) : player.notice('Move the cursor onto a song first')
			case 'd':
			case 'x':
				if (highlight?.item?.meta?.queueIndex !== undefined) {
					return player.removeFromQueue(highlight.item.meta.queueIndex)
				}
				return
			case 'c':
				if (highlight?.owner === 'queue') return player.clearQueue()
				return
			case '?':
				return toggleHelp()
			case 'q':
				return exit()
		}
	})

	return null
}

export default Playback
