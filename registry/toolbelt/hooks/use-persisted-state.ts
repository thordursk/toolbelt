"use client"

import * as React from "react"

// Every hook reading a key shares one parsed value per stored string, so a
// snapshot keeps its identity until the stored string changes
const cache = new Map<string, { raw: string | null; value: unknown }>()
const listeners = new Set<() => void>()

function read<T>(key: string, fallback: T): T {
  let raw: string | null = null
  try {
    raw = localStorage.getItem(key)
  } catch {
    // Storage blocked: behave as if nothing was stored
  }
  const hit = cache.get(key)
  if (hit && hit.raw === raw) return hit.value as T
  let value = fallback
  if (raw !== null) {
    try {
      value = JSON.parse(raw) as T
    } catch {
      // Not ours, or from an older shape: start over from the fallback
    }
  }
  cache.set(key, { raw, value })
  return value
}

function subscribe(onChange: () => void) {
  listeners.add(onChange)
  // Other tabs writing the same keys
  window.addEventListener("storage", onChange)
  return () => {
    listeners.delete(onChange)
    window.removeEventListener("storage", onChange)
  }
}

/** Forgets every key starting with `prefix`, for every hook reading one */
export function clearPersistedState(prefix: string) {
  try {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith(prefix)) localStorage.removeItem(key)
    }
  } catch {
    // Storage blocked: only the in-memory values below were kept
  }
  for (const key of cache.keys()) {
    if (key.startsWith(prefix)) cache.delete(key)
  }
  listeners.forEach((listener) => listener())
}

/**
 * State remembered across reloads in localStorage, shared by every component
 * reading the same key. The server render and hydration use `fallback`; the
 * stored value takes over right after, so the markup always matches.
 */
export function usePersistedState<T>(key: string, fallback: T) {
  // The first fallback, so an inline literal doesn't change the snapshot
  const [initial] = React.useState(fallback)

  const value = React.useSyncExternalStore(
    subscribe,
    () => read(key, initial),
    () => initial
  )

  const setValue = React.useCallback(
    (next: T | ((previous: T) => T)) => {
      const resolved =
        typeof next === "function"
          ? (next as (previous: T) => T)(read(key, initial))
          : next
      try {
        localStorage.setItem(key, JSON.stringify(resolved))
      } catch {
        // Storage blocked or full: the value just won't survive a reload
        cache.set(key, { raw: null, value: resolved })
      }
      listeners.forEach((listener) => listener())
    },
    [key, initial]
  )

  return [value, setValue] as const
}
