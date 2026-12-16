import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

export const DEFAULT_API = 'https://sparklines.samay15jan.com/api'

export const apiBase = () =>
	(process.env.SPARKLINES_API || DEFAULT_API).replace(/\/+$/, '')
export const configDir = () =>
	process.env.SPARKLINES_HOME || path.join(os.homedir(), '.sparklines')
export const configPath = () => path.join(configDir(), 'config')
export const statePath = () => path.join(configDir(), 'state.json')
export const mpvLogPath = () => path.join(configDir(), 'logs', 'mpv.log')

function readJson(file) {
	try {
		return JSON.parse(fs.readFileSync(file, 'utf8'))
	} catch {
		return null
	}
}

function writeJson(file, data, mode) {
	fs.mkdirSync(path.dirname(file), { recursive: true })
	const tmp = `${file}.${process.pid}.tmp`
	fs.writeFileSync(tmp, JSON.stringify(data, null, 2), { mode })
	fs.renameSync(tmp, file)
}

export function readConfig() {
	return readJson(configPath()) || {}
}

export function updateConfig(patch) {
	const next = { ...readConfig(), ...patch }
	writeJson(configPath(), next, 0o600)
	return next
}

export function clearCredentials() {
	const config = readConfig()
	delete config.apiKey
	delete config.token
	delete config.userId
	delete config.username
	writeJson(configPath(), config, 0o600)
	try {
		fs.rmSync(statePath(), { force: true })
	} catch {}
}

export function readState() {
	const state = readJson(statePath())
	return state && state.v === 1 ? state : null
}

export function writeStateSync(state) {
	try {
		writeJson(statePath(), { v: 1, ...state }, 0o600)
	} catch {
	}
}
