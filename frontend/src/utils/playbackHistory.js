// Tiny in-memory history of songs that have already played, so "previous"
// can step back. Lives outside React state on purpose: nothing renders from it.
const MAX_ITEMS = 50
let history = []

export function pushHistory(song) {
  if (!song?.id) return
  if (history[history.length - 1]?.id === song.id) return
  history = [...history.slice(-(MAX_ITEMS - 1)), song]
}

export function popHistory() {
  const song = history[history.length - 1]
  history = history.slice(0, -1)
  return song
}
