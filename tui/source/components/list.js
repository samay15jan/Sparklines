import React, { useMemo } from 'react'
import ListBox from './ListBox.js'

const TITLES = { playlists: 'Playlists', albums: 'Albums', charts: 'Charts' }

// Left-hand list: playlists / albums / charts, depending on the menu.
const List = ({ id, width, height, category, library, loading, selectedId, onSelect }) => {
	const items = useMemo(() => library[category] || [], [library, category])
	return (
		<ListBox
			id={id}
			title={TITLES[category]}
			items={items.map((item) => ({ id: item.id, label: item.name, item }))}
			rows={height - 2}
			width={width}
			height={height}
			selectedId={selectedId}
			loading={loading}
			emptyText='Nothing here yet'
			resetKey={category}
			onSelect={(row) => onSelect(row.item)}
		/>
	)
}

export default List
