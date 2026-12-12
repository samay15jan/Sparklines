import React, { useState, useEffect } from 'react'
import { Text, Newline, Box, useApp } from 'ink'
import { MultiSelect } from '@inkjs/ui'
import Gradient from 'ink-gradient'
import { updateConfig } from '../utils/config.js'

const Language = () => {
	const { exit } = useApp()
	const [message, setMessage] = useState(null)
	const [languages, setLanguages] = useState()

	useEffect(() => {
		if (!languages) return
		try {
			updateConfig({ languages })
			setMessage('Saved! Run `sparklines-tui` to start listening.')
		} catch (error) {
			setMessage(`Could not save configuration: ${error.message}`)
		}
		const timer = setTimeout(exit, 150)
		return () => clearTimeout(timer)
	}, [languages])

	return (
		<Box flexDirection='column' borderDimColor padding={2} alignItems='center'>
			<Gradient name='morning'>
				<Text bold>Please select your desired language for recommendations.</Text>
			</Gradient>
			<Gradient name='morning'>
				<Text>[You can select multiple languages too]</Text>
			</Gradient>
			<Newline />
			<Box
				borderDimColor
				borderStyle='round'
				width={30}
				flexDirection='column'
				padding={0}
				borderColor='#c69a67'
			>
				<MultiSelect
					options={[
						{ label: 'English', value: 'english' },
						{ label: 'Hindi', value: 'hindi' },
						{ label: 'Punjabi', value: 'punjabi' },
						{ label: 'Haryanvi', value: 'haryanvi' },
						{ label: 'Telugu', value: 'telugu' },
						{ label: 'Marathi', value: 'marathi' },
						{ label: 'Gujarati', value: 'gujarati' },
						{ label: 'Bengali', value: 'bengali' },
						{ label: 'Rajasthani', value: 'rajasthani' },
					]}
					highlightText
					onSubmit={(lang) => setLanguages(lang)}
				/>
			</Box>
			{message && (
				<Gradient name='morning'>
					<Text bold>{message}</Text>
				</Gradient>
			)}
		</Box>
	)
}

export default Language
