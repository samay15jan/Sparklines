import React, { useEffect, useState } from 'react'
import { Box, Text, useFocus, useInput } from 'ink'
import { Spinner } from '@inkjs/ui'
import Gradient from 'ink-gradient'
import figures from 'figures'
import { colors } from '../utils/colors.js'

// A round border with its title sitting on the top edge (the v1 look).
export function Frame({ title, right, focused, width, height, children }) {
	return (
		<Box
			flexDirection='column'
			borderStyle='round'
			borderColor={focused ? colors.primary : 'white'}
			borderDimColor={!focused}
			width={width}
			height={height}
		>
			<Box marginTop={-1} paddingX={1} justifyContent='space-between' height={1}>
				{title ? (
					<Gradient name='morning'>
						<Text bold wrap='truncate-end'>
							{` ${title} `}
						</Text>
					</Gradient>
				) : (
					<Box />
				)}
				{right}
			</Box>
			{children}
		</Box>
	)
}

// Scrollable list used by every panel. Enter selects, the app decides what
// that means. `onHighlight` lets global shortcuts (like / queue / ...) know
// which row the cursor is on.
export default function ListBox({
	id,
	title,
	items,
	rows,
	width,
	height,
	selectedId,
	onSelect,
	onHighlight,
	loading,
	emptyText,
	resetKey,
	autoFocus,
	focusable = true,
	focused: focusedProp,
}) {
	const { isFocused } = useFocus({ id, autoFocus, isActive: focusable })
	const focused = focusable ? isFocused : Boolean(focusedProp)
	const [cursor, setCursor] = useState(0)
	const count = items.length
	const at = Math.min(cursor, Math.max(0, count - 1))

	useEffect(() => setCursor(0), [resetKey])

	useEffect(() => {
		onHighlight?.(id, focused && items[at] ? { item: items[at], index: at } : null)
	}, [focused, at, items])
	useEffect(() => () => onHighlight?.(id, null), [])

	useInput(
		(input, key) => {
			if (key.upArrow || input === 'k') setCursor(Math.max(0, at - 1))
			else if (key.downArrow || input === 'j') setCursor(Math.min(count - 1, at + 1))
			else if (key.pageUp) setCursor(Math.max(0, at - rows))
			else if (key.pageDown) setCursor(Math.min(count - 1, at + rows))
			else if (input === 'g') setCursor(0)
			else if (input === 'G') setCursor(count - 1)
			else if (key.return) onSelect?.(items[at], at)
		},
		{ isActive: focused && count > 0 }
	)

	const start = Math.min(Math.max(0, at - Math.floor(rows / 2)), Math.max(0, count - rows))
	const visible = items.slice(start, start + rows)

	return (
		<Frame title={title} focused={focused} width={width} height={height}>
			{loading && count === 0 ? (
				<Spinner type='dots' label='loading' />
			) : count === 0 ? (
				<Text dimColor> {emptyText}</Text>
			) : (
				visible.map((item, i) => {
					const isCursor = focused && start + i === at
					const isSelected = selectedId != null && item.id === selectedId
					return (
						<Box key={`${item.id}:${start + i}`} height={1}>
							<Text color={colors.primary}>{isCursor ? figures.pointer : ' '} </Text>
							<Box flexGrow={1} flexShrink={1} height={1}>
								<Text
									wrap='truncate-end'
									color={isCursor ? 'black' : isSelected ? colors.primary : undefined}
									backgroundColor={isCursor ? 'gray' : undefined}
								>
									{item.label}
								</Text>
							</Box>
							{item.tag ? (
								<Text color={item.tagColor || colors.accent}> {item.tag}</Text>
							) : null}
							{isSelected ? <Text color={colors.primary}> {figures.tick}</Text> : null}
						</Box>
					)
				})
			)}
		</Frame>
	)
}
