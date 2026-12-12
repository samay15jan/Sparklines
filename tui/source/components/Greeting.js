import React from 'react'
import { Box, Text } from 'ink'
import Gradient from 'ink-gradient'
import { colors } from '../utils/colors.js'

export const greetingFor = (hour) =>
	hour < 5 ? 'Good night' : hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

// Top row: greeting on the left; a short-lived notice (or the playback
// settings) on the right.
export default function Greeting({ username, notice, chips, width }) {
	const hello = `${greetingFor(new Date().getHours())}${username ? `, ${username}` : ''}`
	return (
		<Box justifyContent='space-between' width={width} height={1}>
			<Gradient name='morning'>
				<Text bold wrap='truncate-end'>
					{hello}
				</Text>
			</Gradient>
			{notice ? (
				<Text color={colors.secondary} wrap='truncate-end'>
					{notice}
				</Text>
			) : (
				<Text dimColor wrap='truncate-end'>
					{chips}
				</Text>
			)}
		</Box>
	)
}
