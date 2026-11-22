import * as React from "react"
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"

import {
  Toolbelt,
  ToolbeltReadout,
  ToolbeltTool,
  useToolbelt,
  type ToolbeltSettings,
} from "@/registry/toolbelt/toolbar/toolbelt"

class StubResizeObserver {
  static all: StubResizeObserver[] = []
  observed: Element[] = []
  disconnected = false
  constructor(private callback: ResizeObserverCallback) {
    StubResizeObserver.all.push(this)
  }
  observe(element: Element) {
    this.observed.push(element)
  }
  unobserve() {}
  disconnect() {
    this.disconnected = true
  }
  resize() {
    this.callback([], this as unknown as ResizeObserver)
  }
}

const observersOf = (element: Element) =>
  StubResizeObserver.all.filter((observer) =>
    observer.observed.includes(element)
  )

beforeEach(() => {
  StubResizeObserver.all = []
  vi.stubGlobal("ResizeObserver", StubResizeObserver)
  Element.prototype.getAnimations ??= () => []
  localStorage.clear()
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

function RegisteredTools() {
  const { tools } = useToolbelt()
  return (
    <output data-testid="tools">
      {tools.map((tool) => `${tool.id}:${tool.label}:${tool.active}`).join()}
    </output>
  )
}

function Tools({ label, active }: { label: string; active: boolean }) {
  return (
    <Toolbelt storageKey="test">
      <ToolbeltTool id="first" label="First" icon={<span />}>
        first
      </ToolbeltTool>
      <ToolbeltTool id="second" label={label} icon={<span />} active={active}>
        second
      </ToolbeltTool>
      <ToolbeltTool id="third" label="Third" icon={<span />}>
        third
      </ToolbeltTool>
      <RegisteredTools />
    </Toolbelt>
  )
}

test("a tool keeps its place when its active state or label changes", () => {
  const { rerender } = render(<Tools label="Second" active={false} />)
  expect(screen.getByTestId("tools").textContent).toBe(
    "first:First:false,second:Second:false,third:Third:false"
  )

  act(() => rerender(<Tools label="Second" active />))
  expect(screen.getByTestId("tools").textContent).toBe(
    "first:First:false,second:Second:true,third:Third:false"
  )

  act(() => rerender(<Tools label="Renamed" active />))
  expect(screen.getByTestId("tools").textContent).toBe(
    "first:First:false,second:Renamed:true,third:Third:false"
  )

  act(() => rerender(<Tools label="Renamed" active={false} />))
  expect(screen.getByTestId("tools").textContent).toBe(
    "first:First:false,second:Renamed:false,third:Third:false"
  )
})

function Readout({ settings }: { settings: Partial<ToolbeltSettings> }) {
  return (
    <Toolbelt storageKey="test" defaultSettings={settings}>
      <ToolbeltTool id="perf" label="Performance" icon={<span />}>
        perf
      </ToolbeltTool>
      <ToolbeltReadout tool="perf" label="Frame rate">
        60 fps
      </ToolbeltReadout>
    </Toolbelt>
  )
}

const readout = () =>
  document.querySelector<HTMLElement>("[data-slot=toolbelt-readout]")!

const resizeTo = (element: HTMLElement, width: number, height: number) => {
  Object.defineProperty(element, "offsetWidth", {
    configurable: true,
    value: width,
  })
  Object.defineProperty(element, "offsetHeight", {
    configurable: true,
    value: height,
  })
  observersOf(element).forEach((observer) => observer.resize())
}

test("a readout never gets shorter, and is watched again when its element or axis changes", () => {
  const { rerender } = render(<Readout settings={{}} />)
  const button = readout()
  expect(button.tagName).toBe("BUTTON")
  const [buttonObserver] = observersOf(button)
  expect(buttonObserver).toBeDefined()

  resizeTo(button, 60, 32)
  expect(button.style.minWidth).toBe("60px")
  resizeTo(button, 40, 32)
  expect(button.style.minWidth).toBe("60px")

  act(() => rerender(<Readout settings={{ hiddenTools: ["perf"] }} />))
  const span = readout()
  expect(span.tagName).toBe("SPAN")
  expect(buttonObserver.disconnected).toBe(true)
  const [spanObserver] = observersOf(span)
  expect(spanObserver?.disconnected).toBe(false)
  resizeTo(span, 48, 32)
  expect(span.style.minWidth).toBe("48px")

  act(() =>
    rerender(<Readout settings={{ hiddenTools: ["perf"], position: "left" }} />)
  )
  expect(readout()).toBe(span)
  expect(spanObserver.disconnected).toBe(true)
  expect(span.style.minWidth).toBe("")
  resizeTo(span, 32, 70)
  expect(span.style.minHeight).toBe("70px")
  expect(span.style.minWidth).toBe("")
})

function PopoverWithReadout() {
  return (
    <Toolbelt storageKey="test">
      <ToolbeltTool id="panel" label="Panel" icon={<span />} display="popover">
        panel content
      </ToolbeltTool>
      <ToolbeltReadout tool="panel" label="Panel readout">
        42
      </ToolbeltReadout>
    </Toolbelt>
  )
}

test("pressing a readout closes its open popover, and the click that follows doesn't reopen it however late", async () => {
  const realNow = performance.now.bind(performance)
  let elapsed = 0
  vi.spyOn(performance, "now").mockImplementation(() => realNow() + elapsed)

  render(<PopoverWithReadout />)
  const toolButton = screen.getByRole("button", { name: "Panel" })
  const readoutButton = screen.getByRole("button", { name: "Panel readout" })

  await act(async () => fireEvent.click(toolButton))
  expect(toolButton.getAttribute("aria-pressed")).toBe("true")
  expect(screen.getByText("panel content")).toBeDefined()

  await act(async () => {
    fireEvent.pointerDown(readoutButton, { pointerType: "touch", button: 0 })
    fireEvent.touchStart(readoutButton, {
      touches: [{ clientX: 0, clientY: 0 }],
    })
    fireEvent.pointerUp(readoutButton, { pointerType: "touch", button: 0 })
    fireEvent.touchEnd(readoutButton, { touches: [] })
    fireEvent.mouseDown(readoutButton)
  })
  expect(toolButton.getAttribute("aria-pressed")).toBe("false")

  elapsed += 1000
  await act(async () => {
    fireEvent.mouseUp(readoutButton)
    fireEvent.click(readoutButton)
  })
  expect(toolButton.getAttribute("aria-pressed")).toBe("false")

  await act(async () => {
    fireEvent.pointerDown(readoutButton, { pointerType: "mouse", button: 0 })
    fireEvent.click(readoutButton, { detail: 1 })
  })
  expect(toolButton.getAttribute("aria-pressed")).toBe("true")
})
