import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"

import { HIDDEN_NOTICE_MS } from "@/registry/toolbelt/toolbar/toolbelt"

import { ShortcutShowcase } from "./shortcut-showcase"

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const pressShortcut = (init: KeyboardEventInit = {}) =>
  act(() => {
    fireEvent.keyDown(document, { code: "Period", ctrlKey: true, ...init })
  })

test("the toolbelt's shortcut hides the bar, with the notice kept as long as the toolbelt keeps it", () => {
  render(<ShortcutShowcase />)
  expect(HIDDEN_NOTICE_MS).toBe(6000)

  pressShortcut()
  expect(screen.getByRole("status").textContent).toContain("Dev tools hidden")

  act(() => vi.advanceTimersByTime(HIDDEN_NOTICE_MS - 1))
  expect(screen.getByRole("status").textContent).toContain("Dev tools hidden")

  act(() => vi.advanceTimersByTime(1))
  expect(screen.getByRole("status").textContent).toBe("")
})

test("the shortcut with another modifier is left alone, as the toolbelt leaves it", () => {
  render(<ShortcutShowcase />)

  pressShortcut({ shiftKey: true })
  pressShortcut({ altKey: true })
  pressShortcut({ ctrlKey: false })

  expect(screen.getByRole("status").textContent).toBe("")
  expect(screen.getByRole("button", { name: "Hide the bar" })).toBeDefined()
})
