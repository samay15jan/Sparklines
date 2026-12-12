import React, { createContext, useContext, useSyncExternalStore } from 'react'

const PlayerContext = createContext(null)

// Re-renders consumers whenever the Player (plain JS, see controller.js) changes.
export function PlayerProvider({ player, children }) {
	const state = useSyncExternalStore(player.subscribe, player.getState)
	return (
		<PlayerContext.Provider value={{ player, state }}>
			{children}
		</PlayerContext.Provider>
	)
}

export const usePlayer = () => useContext(PlayerContext)
