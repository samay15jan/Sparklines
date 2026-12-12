import { spawn, spawnSync } from 'node:child_process'
import { EventEmitter } from 'node:events'
import fs from 'node:fs'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'

export const mpvBinary = () => process.env.SPARKLINES_MPV || 'mpv'

export const defaultSocketPath = () =>
	process.platform === 'win32'
		? `\\\\.\\pipe\\sparklines-mpv-${process.pid}`
		: path.join(os.tmpdir(), `sparklines-mpv-${process.pid}.sock`)

export function checkMpv() {
	const res = spawnSync(mpvBinary(), ['--version'], { stdio: 'ignore' })
	if (res.error?.code === 'ENOENT') {
		return (
			'mpv is required for audio playback but was not found.\n' +
			'  macOS:   brew install mpv\n' +
			'  Debian:  sudo apt install mpv\n' +
			'  Arch:    sudo pacman -S mpv\n' +
			'  Windows: winget install mpv'
		)
	}
	if (res.error) return `Could not run mpv: ${res.error.message}`
	return null
}

const OBSERVED = ['time-pos', 'duration', 'pause', 'volume', 'mute', 'speed']

export class Mpv extends EventEmitter {
	constructor({
		bin = mpvBinary(),
		socketPath = defaultSocketPath(),
		volume = 80,
		mute = false,
		logFile,
		extraArgs = (process.env.SPARKLINES_MPV_ARGS || '').split(/\s+/).filter(Boolean),
	} = {}) {
		super()
		this.bin = bin
		this.socketPath = socketPath
		this.volume = volume
		this.mute = mute
		this.logFile = logFile
		this.extraArgs = extraArgs
		this.child = null
		this.socket = null
		this._buffer = ''
		this._id = 0
		this._pending = new Map()
		this._closed = false
		this.entryId = undefined
	}

	async start() {
		const args = [
			'--no-video',
			'--idle=yes',
			'--no-terminal',
			'--force-window=no',
			'--audio-display=no',
			'--ytdl=no',
			`--volume=${this.volume}`,
			`--mute=${this.mute ? 'yes' : 'no'}`,
			`--input-ipc-server=${this.socketPath}`,
			'--msg-level=all=warn',
		]
		if (this.logFile) {
			fs.mkdirSync(path.dirname(this.logFile), { recursive: true })
			args.push(`--log-file=${this.logFile}`)
		}
		args.push(...this.extraArgs)

		await new Promise((resolve, reject) => {
			const child = spawn(this.bin, args, { stdio: 'ignore' })
			this.child = child
			let settled = false
			const fail = (err) => {
				if (!settled) {
					settled = true
					reject(err)
				} else {
					this.emit('exit', err)
				}
			}
			child.on('error', fail)
			child.on('exit', (code) => fail(new Error(`mpv exited (code ${code})`)))
			this._connect(Date.now() + 8000).then(
				() => {
					if (!settled) {
						settled = true
						resolve()
					}
				},
				(err) => fail(err)
			)
		})

		for (const [i, name] of OBSERVED.entries()) {
			this.socket.write(JSON.stringify({ command: ['observe_property', i + 1, name] }) + '\n')
		}
	}

	_connect(deadline) {
		return new Promise((resolve, reject) => {
			const attempt = () => {
				if (this._closed) return reject(new Error('mpv closed'))
				const socket = net.connect(this.socketPath)
				socket.once('connect', () => {
					this.socket = socket
					socket.setEncoding('utf8')
					socket.on('data', (chunk) => this._onData(chunk))
					socket.on('close', () => {
						for (const { reject: rej, timer } of this._pending.values()) {
							clearTimeout(timer)
							rej(new Error('mpv connection closed'))
						}
						this._pending.clear()
						if (!this._closed) this.emit('exit')
					})
					socket.on('error', () => {})
					resolve()
				})
				socket.once('error', () => {
					socket.destroy()
					if (Date.now() > deadline) reject(new Error('Timed out waiting for mpv'))
					else setTimeout(attempt, 40)
				})
			}
			attempt()
		})
	}

	_onData(chunk) {
		this._buffer += chunk
		let nl
		while ((nl = this._buffer.indexOf('\n')) >= 0) {
			const line = this._buffer.slice(0, nl)
			this._buffer = this._buffer.slice(nl + 1)
			if (!line.trim()) continue
			let msg
			try {
				msg = JSON.parse(line)
			} catch {
				continue
			}
			if (msg.request_id !== undefined && this._pending.has(msg.request_id)) {
				const { resolve, reject, timer, name } = this._pending.get(msg.request_id)
				this._pending.delete(msg.request_id)
				clearTimeout(timer)
				if (msg.error === 'success') {
					if (name === 'loadfile') this.entryId = msg.data?.playlist_entry_id
					resolve(msg.data)
				} else reject(new Error(msg.error))
			} else if (msg.event === 'property-change') {
				this.emit('property', msg.name, msg.data)
			} else if (msg.event === 'file-loaded') {
				this.emit('file-loaded')
			} else if (msg.event === 'end-file') {
				this.emit('end-file', {
					reason: msg.reason,
					entryId: msg.playlist_entry_id,
					error: msg.file_error,
				})
			}
		}
	}

	command(...args) {
		return new Promise((resolve, reject) => {
			if (!this.socket || this.socket.destroyed) {
				return reject(new Error('mpv is not running'))
			}
			const id = ++this._id
			const timer = setTimeout(() => {
				this._pending.delete(id)
				reject(new Error(`mpv command timed out: ${args[0]}`))
			}, 10000)
			this._pending.set(id, { resolve, reject, timer, name: args[0] })
			this.socket.write(JSON.stringify({ command: args, request_id: id }) + '\n')
		})
	}

	// Controls are fire-and-forget: a failed seek must never crash the UI.
	_do(...args) {
		return this.command(...args).catch(() => undefined)
	}

	loadfile(url) {
		return this.command('loadfile', url, 'replace')
	}
	setPause(value) {
		return this._do('set_property', 'pause', value)
	}
	cyclePause() {
		return this._do('cycle', 'pause')
	}
	seekRelative(seconds) {
		return this._do('seek', seconds, 'relative')
	}
	seekAbsolute(seconds) {
		return this._do('seek', seconds, 'absolute')
	}
	addVolume(delta) {
		return this._do('add', 'volume', delta)
	}
	cycleMute() {
		return this._do('cycle', 'mute')
	}
	addSpeed(delta) {
		return this._do('add', 'speed', delta)
	}

	// Synchronous teardown, safe to call from process.on('exit').
	killSync() {
		this._closed = true
		try {
			this.socket?.destroy()
		} catch {}
		try {
			this.child?.kill('SIGKILL')
		} catch {}
		if (process.platform !== 'win32') {
			try {
				fs.rmSync(this.socketPath, { force: true })
			} catch {}
		}
	}
}
