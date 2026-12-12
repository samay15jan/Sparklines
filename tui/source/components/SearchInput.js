import React from 'react'
import { Box, Text, useInput } from 'ink'
import figures from 'figures'
import { colors } from '../utils/colors.js'

// Tiny single-line input. We don't use @inkjs/ui's TextInput here because it
// inserts the letter of any ctrl+<letter> shortcut (ctrl+a, ctrl+k ...) into
// the text.
export default function SearchInput({
	value,
	onChange,
	onSubmit,
	onCancel,
	isActive,
	placeholder,
	maxChars = 30,
}) {
	useInput(
		(input, key) => {
			if (key.return) return onSubmit(value)
			if (key.escape) return onCancel?.()
			if (key.backspace || key.delete) return onChange(value.slice(0, -1))
			if (key.ctrl && input === 'u') return onChange('')
			if (key.ctrl && input === 'w') return onChange(value.replace(/\s*\S+\s*$/, ''))
			if (
				key.ctrl || key.meta || key.tab || key.upArrow || key.downArrow ||
				key.leftArrow || key.rightArrow || key.pageUp || key.pageDown
			) {
				return
			}
			if (input) onChange(value + input.replace(/[\r\n]+/g, ' '))
		},
		{ isActive }
	)

	const shown = value.length > maxChars ? value.slice(-maxChars) : value
	return (
		<Box
			borderStyle='round'
			borderColor={isActive ? colors.primary : 'white'}
			borderDimColor={!isActive}
			paddingX={1}
			height={3}
		>
			<Text color={colors.primary}>{figures.pointer} </Text>
			{shown ? <Text>{shown}</Text> : <Text dimColor>{placeholder}</Text>}
			{isActive ? <Text inverse> </Text> : null}
		</Box>
	)
}
