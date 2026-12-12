// Parse an LRC file ("[01:23.45] some words") into [{ t: seconds, text }].
const STAMP = /\[(\d{1,3}):(\d{1,2})(?:[.:](\d{1,3}))?\]/g
const LEADING = /^(\s*\[\d{1,3}:\d{1,2}(?:[.:]\d{1,3})?\])+/

export function parseLrc(text) {
	const lines = []
	let offset = 0
	for (const raw of String(text || '').split(/\r?\n/)) {
		const stamps = [...raw.matchAll(STAMP)]
		const leading = LEADING.exec(raw)
		if (!leading || !stamps.length) {
			const tag = /^\s*\[offset:\s*(-?\d+)\s*\]/i.exec(raw)
			if (tag) offset = Number(tag[1]) / 1000
			continue
		}
		const body = raw
			.slice(leading[0].length)
			.replace(/<\d{1,3}:\d{1,2}(?:[.:]\d{1,3})?>/g, '') // enhanced per-word stamps
			.trim()
		for (const m of leading[0].matchAll(STAMP)) {
			const frac = m[3] ? Number(`0.${m[3]}`) : 0
			lines.push({ t: Number(m[1]) * 60 + Number(m[2]) + frac, text: body })
		}
	}
	// a positive [offset] makes the words appear earlier
	return lines
		.map((l) => ({ ...l, t: Math.max(0, l.t - offset) }))
		.sort((a, b) => a.t - b.t)
}

// Index of the line being sung at `position` (-1 before the first line).
export function lineAt(lines, position) {
	let lo = 0
	let hi = lines.length - 1
	let found = -1
	while (lo <= hi) {
		const mid = (lo + hi) >> 1
		if (lines[mid].t <= position) {
			found = mid
			lo = mid + 1
		} else hi = mid - 1
	}
	return found
}
