import React from 'react'
import { Box, Text } from 'ink'
import Gradient from 'ink-gradient'
import BigText from 'ink-big-text'

const KEYS = [
	['Tab / ctrl+a s d f', 'move between panels'],
	['↑ ↓  j k  g G', 'move in a list'],
	['Enter', 'play / open the selected item'],
	['space', 'play / pause (also resumes last session)'],
	['n  p', 'next / previous song'],
	['← →', 'seek 5 seconds'],
	['[ ]   m', 'volume down / up, mute'],
	['ctrl+← →', 'playback speed'],
	['l  L', 'like the playing song / the song under the cursor'],
	['a  A', 'add to queue / play next'],
	['s  r  u', 'shuffle, repeat (off/all/one), autoplay'],
	['ctrl+k', 'search songs & albums (t switches, / edits)'],
	['ctrl+q', 'queue (d removes, c clears, Enter jumps)'],
	['ctrl+l', 'lyrics (coming soon)'],
	['ctrl+x', 'hide the side panel'],
	['? or alt+h', 'toggle this help'],
	['q  or ctrl+c', 'quit'],
]

const HelpBox = ({ width, height }) => (
	<Box
		flexDirection='column'
		justifyContent='center'
		alignItems='center'
		borderStyle='round'
		borderColor='#c69a67'
		width={width}
		height={height}
	>
		<Gradient name='morning'>
			<BigText text='Sparklines-TUI' font='tiny' />
		</Gradient>
		<Text color='black' backgroundColor='#c69a67' dimColor>
			The coolest way to stream your favorite music from terminal!
		</Text>
		<Box flexDirection='column' marginTop={1}>
			{KEYS.map(([keys, what]) => (
				<Box key={keys}>
					<Box width={22}>
						<Gradient name='morning'>
							<Text>{keys}</Text>
						</Gradient>
					</Box>
					<Text>{what}</Text>
				</Box>
			))}
		</Box>
	</Box>
)

export default HelpBox
