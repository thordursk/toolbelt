import { act, renderHook } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"

import {
  clearPersistedState,
  usePersistedState,
} from "@/registry/toolbelt/state/use-persisted-state"

const PREFIX = "persisted-test:"
const KEY = `${PREFIX}value`

function storageFull() {
  return vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new DOMException("Quota exceeded", "QuotaExceededError")
  })
}

function storageBlocked() {
  const blocked = () => {
    throw new DOMException("Blocked", "SecurityError")
  }
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(blocked)
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(blocked)
  vi.spyOn(Storage.prototype, "removeItem").mockImplementation(blocked)
}

beforeEach(() => {
  localStorage.clear()
  clearPersistedState(PREFIX)
})

afterEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
  clearPersistedState(PREFIX)
})

test("reads the stored value after hydration", () => {
  localStorage.setItem(KEY, JSON.stringify("stored"))
  const { result } = renderHook(() => usePersistedState(KEY, "fallback"))
  expect(result.current[0]).toBe("stored")
})

test("keeps a write in the session when storage is full and the key already holds a value", () => {
  localStorage.setItem(KEY, JSON.stringify("old"))
  const { result } = renderHook(() => usePersistedState(KEY, "fallback"))
  expect(result.current[0]).toBe("old")

  storageFull()
  act(() => result.current[1]("new"))

  expect(result.current[0]).toBe("new")
  const other = renderHook(() => usePersistedState(KEY, "fallback"))
  expect(other.result.current[0]).toBe("new")
})

test("applies functional updates to the in-session value when storage is full", () => {
  localStorage.setItem(KEY, JSON.stringify(1))
  const { result } = renderHook(() => usePersistedState(KEY, 0))

  storageFull()
  act(() => result.current[1]((previous) => previous + 1))
  act(() => result.current[1]((previous) => previous + 1))

  expect(result.current[0]).toBe(3)
})

test("lets a later change to the stored string win over the in-session value", () => {
  localStorage.setItem(KEY, JSON.stringify("old"))
  const { result } = renderHook(() => usePersistedState(KEY, "fallback"))

  const full = storageFull()
  act(() => result.current[1]("new"))
  full.mockRestore()

  act(() => {
    localStorage.setItem(KEY, JSON.stringify("from another tab"))
    window.dispatchEvent(new StorageEvent("storage", { key: KEY }))
  })

  expect(result.current[0]).toBe("from another tab")
})

test("keeps a write in the session when storage is blocked", () => {
  const { result } = renderHook(() => usePersistedState(KEY, "fallback"))

  storageBlocked()
  act(() => result.current[1]("new"))

  expect(result.current[0]).toBe("new")
})

test("clearPersistedState forgets an in-session value when storage is full", () => {
  localStorage.setItem(KEY, JSON.stringify("old"))
  const { result } = renderHook(() => usePersistedState(KEY, "fallback"))

  storageFull()
  act(() => result.current[1]("new"))
  act(() => clearPersistedState(PREFIX))

  expect(result.current[0]).toBe("fallback")
  expect(localStorage.getItem(KEY)).toBeNull()
})

test("clearPersistedState forgets an in-session value when storage is blocked", () => {
  const { result } = renderHook(() => usePersistedState(KEY, "fallback"))

  storageBlocked()
  act(() => result.current[1]("new"))
  act(() => clearPersistedState(PREFIX))

  expect(result.current[0]).toBe("fallback")
})

test("clearPersistedState leaves keys outside the prefix alone", () => {
  localStorage.setItem("other:value", JSON.stringify("kept"))
  const { result } = renderHook(() => usePersistedState("other:value", "x"))

  act(() => clearPersistedState(PREFIX))

  expect(result.current[0]).toBe("kept")
  localStorage.removeItem("other:value")
  clearPersistedState("other:")
})
