import React, { useState } from 'react'
import { Text, Newline, Box } from 'ink'
import { PasswordInput, EmailInput } from '@inkjs/ui'
import axios from 'axios'
import Gradient from 'ink-gradient'
import { apiBase, updateConfig } from '../utils/config.js'

const auth = ({ handleMenu, setShowAuth }) => {
	const [type, setType] = useState(true)
	const [email, setEmail] = useState('')
	const [password, setPassword] = useState('')
	const [errorMessage, setErrorMessage] = useState(null)
	const [successMessage, setSuccessMessage] = useState(null)

	// register -> login -> fetch profile -> create a never-expiring API key
	const handleSubmit = async () => {
		try {
			if (!email.length > 0 || !password.length > 0) {
				setErrorMessage('Error: Fields cannot be empty')
				return
			}
			const base = apiBase()
			const userData = { email, password }
			if (handleMenu === 'register') {
				await axios.post(`${base}/auth/register`, userData)
			}
			const login = await axios.post(`${base}/auth/login`, userData)
			const profile = await axios.get(`${base}/user/profile`, {
				headers: { Authorization: `Bearer ${login.data.data}` },
			})
			const { userId, username } = profile.data.data
			const apiToken = await axios.post(`${base}/token/generate`, {
				userId,
				expiry: 'never',
			})
			// userId is needed by the /user routes (liked songs, recently played)
			updateConfig({ apiKey: apiToken.data.data.apiKey, userId, username })
			setErrorMessage(null)
			setSuccessMessage(profile.data.message)
			setShowAuth(false)
		} catch (error) {
			setSuccessMessage(null)
			setErrorMessage(
				`Error: ${error?.response?.data?.message || error?.message || 'Server Error'}`
			)
		}
	}

	return (
		<Box flexDirection='column' borderDimColor padding={2} alignItems='center'>
			<Gradient name='morning'>
				<Text bold>Welcome to Sparklines!</Text>
			</Gradient>
			<Gradient name='morning'>
				<Text>Embrace the Rhythm of Your Soul</Text>
			</Gradient>
			<Gradient name='morning'>
				<Text>[{handleMenu}]</Text>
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
				{type ? (
					<EmailInput
						placeholder='Enter Email...'
						value={email}
						onChange={(value) => setEmail(value)}
						onSubmit={() => setType(!type)}
					/>
				) : (
					<PasswordInput
						placeholder='Enter password...'
						value={password}
						onChange={(value) => setPassword(value)}
						onSubmit={handleSubmit}
					/>
				)}
			</Box>
			<Gradient name='morning'>
				<Text bold>{errorMessage || successMessage}</Text>
			</Gradient>
		</Box>
	)
}

export default auth
