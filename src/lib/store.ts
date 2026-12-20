import { useSyncExternalStore } from 'react'
import type { FamilyId, Response } from './types'

export interface AiReading {
  label: string
  evidence: string
  feedback: string
}

export interface SavedState {
  responses: Record<string, Response>
  /** Free-text explanations and what the AI read in them (never sent anywhere else). */
  explanations: Record<string, { text: string; ai: AiReading | 'resting' | null }>
  /** Items where the student confirmed the AI's reading of their words. */
  confirmed: Record<string, string>
  rechecks: Partial<Record<FamilyId, Response>>
  heroDone?: boolean
  /** Finished attempts in this browser, newest last. */
  history?: { at: string; right: number; real: number; code: string }[]
  finishedAt?: string
}

const KEY = 'thinkprint:v1'
const empty = (): SavedState => ({ responses: {}, explanations: {}, confirmed: {}, rechecks: {} })

function load(): SavedState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return empty()
    return { ...empty(), ...(JSON.parse(raw) as SavedState) }
  } catch {
    return empty()
  }
}

let state: SavedState = typeof localStorage === 'undefined' ? empty() : load()
const listeners = new Set<() => void>()

export function getState() {
  return state
}

export function setState(update: (s: SavedState) => SavedState) {
  state = update(state)
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* storage full or blocked: keep working in memory */
  }
  listeners.forEach((l) => l())
}

export function resetCheck() {
  setState((s) => ({ ...empty(), heroDone: s.heroDone, history: s.history }))
}

export function useStore(): SavedState {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => state,
    () => state,
  )
}
