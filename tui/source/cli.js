#!/usr/bin/env node
import React from 'react'
import { render } from 'ink'
import meow from 'meow'
import App from './app.js'
import { checkMpv } from './player/mpv.js'
import { createRuntime } from './runtime.js'
import { clearCredentials, readConfig } from './utils/config.js'

const HELP = `
	Usage
	  $ sparklines-tui

	Options
	  --login, -l       Log in to the application
	  --register, -r    Register a new account
	  --logout          Forget the saved login and resume data
	  --version, -v     Show the version
	  --help, -h        Show this help message

	Examples
	  $ sparklines-tui --login
	  $ sparklines-tui --register
	  $ sparklines-tui

	Press ? inside the app for every keyboard shortcut.
	Requires mpv (https://mpv.io) for audio playback.

	For more information, refer github repository at https://github.com/samay15jan/sparklines
`

const cli = meow(HELP, {
	importMeta: import.meta,
	autoHelp: false,
	autoVersion: false,
	flags: {
		login: { type: 'boolean', shortFlag: 'l' },
		register: { type: 'boolean', shortFlag: 'r' },
		logout: { type: 'boolean' },
		version: { type: 'boolean', shortFlag: 'v' },
		help: { type: 'boolean', shortFlag: 'h' },
	},
})

const fail = (message) => {
	console.error(message)
	process.exit(1)
}

if (cli.flags.help) {
	console.log(HELP)
	process.exit(0)
}
if (cli.flags.version) {
	console.log(cli.pkg.version)
	process.exit(0)
}
if (cli.flags.logout) {
	clearCredentials()
	console.log('Logged out. Run `sparklines-tui --login` to sign in again.')
	process.exit(0)
}
if (!process.stdin.isTTY || !process.stdout.isTTY) {
	fail('sparklines-tui needs an interactive terminal.')
}

// Full-screen app: use the alternate screen so the shell is restored on exit.
const enterScreen = () => process.stdout.write('\x1b[?1049h\x1b[H')
const leaveScreen = () => process.stdout.write('\x1b[?1049l')

if (cli.flags.login || cli.flags.register) {
	render(<App login={cli.flags.login} register={cli.flags.register} />)
} else {
	if (!readConfig().apiKey) {
		fail('You are not logged in. Run `sparklines-tui --login` (or `--register`) first.')
	}
	const problem = checkMpv()
	if (problem) fail(problem)

	let runtime
	try {
		runtime = await createRuntime()
	} catch (error) {
		fail(
			error?.code === 'AUTH' || error?.code === 'NETWORK'
				? error.message
				: `Could not start Sparklines: ${error?.message || error}`
		)
	}

	enterScreen()
	process.on('exit', leaveScreen)
	const app = render(<App runtime={runtime} />)
	await app.waitUntilExit()
	runtime.player.destroy()
	process.exit(0)
}
