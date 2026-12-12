import React from 'react'
import ListBox from './ListBox.js'

export const MENU_ITEMS = [
	{ id: 'playlists', label: 'Latest Playlists' },
	{ id: 'albums', label: 'Top Albums' },
	{ id: 'charts', label: 'New Charts' },
	{ id: 'liked', label: 'Liked Songs' },
	{ id: 'recent', label: 'Recently Played' },
]

const Menu = ({ id, width, selected, returnValue }) => (
	<ListBox
		id={id}
		title='Made For You'
		items={MENU_ITEMS}
		rows={MENU_ITEMS.length}
		width={width}
		height={MENU_ITEMS.length + 2}
		selectedId={selected}
		onSelect={(item) => returnValue(item.id)}
	/>
)

export default Menu
