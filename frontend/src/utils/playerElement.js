import { useSyncExternalStore } from 'react'

let playerElement = null
const listeners = new Set()

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function getSnapshot() {
  return playerElement
}

export function setPlayerElement(element) {
  if (playerElement === element) return
  playerElement = element
  listeners.forEach((listener) => listener())
}

export function clearPlayerElement(element) {
  if (playerElement === element) setPlayerElement(null)
}

export default function usePlayerElement() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}
