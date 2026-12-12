import { createApi } from './api/client.js'
import { Mpv } from './player/mpv.js'
import { Player } from './player/controller.js'
import {
	apiBase,
	mpvLogPath,
	readConfig,
	readState,
	updateConfig,
	writeStateSync,
} from './utils/config.js'

export async function createRuntime() {
	const config = readConfig()
	const api = createApi({ baseUrl: apiBase(), apiKey: config.apiKey, userId: config.userId })

	if (!config.userId) {
		const profile = await api.profile()
		Object.assign(config, updateConfig({ userId: profile.userId, username: profile.username }))
		api.setUserId(profile.userId)
	}

	const saved = readState()
	const mpv = new Mpv({
		volume: saved?.volume ?? 80,
		mute: saved?.muted ?? false,
		logFile: mpvLogPath(),
	})
	await mpv.start()

	const player = new Player({ mpv, api, saved, saveState: writeStateSync })
	mpv.on('exit', () => player.notice('Audio engine (mpv) stopped - restart sparklines-tui', 60000))

	const cleanup = () => player.destroy()
	process.on('exit', cleanup)
	for (const signal of ['SIGTERM', 'SIGHUP']) {
		process.on(signal, () => {
			cleanup()
			process.exit(0)
		})
	}

	return { api, player, mpv, config }
}
