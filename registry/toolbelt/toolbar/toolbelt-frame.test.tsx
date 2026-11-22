import { act, cleanup, render } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"

import {
  TOOLBELT_FRAME_ATTRIBUTE,
  Toolbelt,
} from "@/registry/toolbelt/toolbar/toolbelt"

let warn: ReturnType<typeof vi.spyOn>

beforeEach(() => {
  vi.useFakeTimers()
  warn = vi.spyOn(console, "warn").mockImplementation(() => {})
  const frame = document.createElement("iframe")
  frame.setAttribute(TOOLBELT_FRAME_ATTRIBUTE, "")
  Object.defineProperty(window, "frameElement", {
    configurable: true,
    get: () => frame,
  })
})

afterEach(() => {
  cleanup()
  document.body.innerHTML = ""
  Reflect.deleteProperty(window, "frameElement")
  warn.mockRestore()
  vi.useRealTimers()
})

function addOverlay(markup: string) {
  const host = document.createElement("nextjs-portal")
  const root = host.attachShadow({ mode: "open" })
  root.innerHTML = markup
  document.body.append(host)
  return root
}

const renderInFrame = () =>
  render(
    <Toolbelt>
      <div data-slot="host-bar" />
    </Toolbelt>
  )

test("a framed page renders no toolbelt and hides Next's dev indicator", () => {
  const root = addOverlay(`<div id="devtools-indicator"></div>`)
  renderInFrame()
  expect(document.querySelector("[data-slot=host-bar]")).toBeNull()
  const css = root.adoptedStyleSheets
    .flatMap((sheet) => Array.from(sheet.cssRules, (rule) => rule.cssText))
    .join("\n")
  expect(css).toContain("#devtools-indicator")
  expect(css).toContain("display: none")
})

test("no warning while the selector finds the indicator", () => {
  addOverlay(`<div id="devtools-indicator"></div>`)
  renderInFrame()
  act(() => vi.advanceTimersByTime(60_000))
  expect(warn).not.toHaveBeenCalled()
})

test("no warning when the page has no dev overlay", () => {
  renderInFrame()
  act(() => vi.advanceTimersByTime(60_000))
  expect(warn).not.toHaveBeenCalled()
})

test("warns once when the overlay is there but the selector finds nothing", async () => {
  addOverlay(`<div id="renamed-indicator"></div>`)
  renderInFrame()
  act(() => vi.advanceTimersByTime(60_000))
  const late = addOverlay(`<div id="renamed-indicator"></div>`)
  await act(async () => {})
  expect(late.adoptedStyleSheets).toHaveLength(1)
  act(() => vi.advanceTimersByTime(60_000))
  expect(warn).toHaveBeenCalledOnce()
  expect(String(warn.mock.calls[0][0])).toContain("#devtools-indicator")
})

test("an indicator that mounts after the overlay doesn't warn", () => {
  const root = addOverlay("")
  renderInFrame()
  act(() => vi.advanceTimersByTime(500))
  root.innerHTML = `<div id="devtools-indicator"></div>`
  act(() => vi.advanceTimersByTime(60_000))
  expect(warn).not.toHaveBeenCalled()
})
