import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"

import { DocsNav } from "@/app/docs/docs-nav"

const SECTIONS = [
  { id: "get-started", label: "Get started" },
  { id: "parts", label: "How the bar works" },
  { id: "built-in", label: "Built-in tools" },
  { id: "your-own", label: "Your own tools" },
  { id: "existing", label: "Popular devtools" },
]

const VIEWPORT = 800

let tops: Record<string, number>
let documentHeight: number
let layoutReads: number
let frames: FrameRequestCallback[]
let resizeObservers: { callback: ResizeObserverCallback; targets: Element[] }[]

function setLayout(next: Record<string, number>, height: number) {
  tops = next
  documentHeight = height
}

function flushFrames() {
  act(() => {
    const pending = frames
    frames = []
    pending.forEach((frame) => frame(performance.now()))
  })
}

function scrollTo(y: number) {
  act(() => {
    window.scrollY = y
    window.dispatchEvent(new Event("scroll"))
  })
  flushFrames()
}

function current() {
  return screen
    .getAllByRole("link")
    .find((link) => link.getAttribute("aria-current") === "location")
    ?.getAttribute("href")
}

beforeEach(() => {
  setLayout(
    {
      "get-started": 200,
      parts: 1000,
      "built-in": 2000,
      "your-own": 2600,
      existing: 2800,
    },
    3000
  )
  layoutReads = 0
  frames = []
  resizeObservers = []

  for (const { id } of SECTIONS) {
    const section = document.createElement("section")
    section.id = id
    section.getBoundingClientRect = () => {
      layoutReads += 1
      return { top: tops[id] - window.scrollY } as DOMRect
    }
    document.body.append(section)
  }

  Object.defineProperty(window, "scrollY", {
    configurable: true,
    writable: true,
    value: 0,
  })
  Object.defineProperty(window, "innerHeight", {
    configurable: true,
    writable: true,
    value: VIEWPORT,
  })
  Object.defineProperty(document.documentElement, "scrollHeight", {
    configurable: true,
    get: () => documentHeight,
  })

  vi.stubGlobal("requestAnimationFrame", (frame: FrameRequestCallback) => {
    frames.push(frame)
    return frames.length
  })
  vi.stubGlobal("cancelAnimationFrame", () => {})
  vi.stubGlobal(
    "ResizeObserver",
    class {
      targets: Element[] = []
      constructor(callback: ResizeObserverCallback) {
        resizeObservers.push({ callback, targets: this.targets })
      }
      observe(target: Element) {
        this.targets.push(target)
      }
      unobserve() {}
      disconnect() {}
    }
  )
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  document.body.innerHTML = ""
})

test("highlights the first section before scrolling", () => {
  render(<DocsNav sections={SECTIONS} />)
  expect(current()).toBe("#get-started")
})

test("activates a section once its top reaches the reading line", () => {
  render(<DocsNav sections={SECTIONS} />)

  scrollTo(858)
  expect(current()).toBe("#get-started")

  scrollTo(859)
  expect(current()).toBe("#parts")

  scrollTo(1860)
  expect(current()).toBe("#built-in")
})

test("sections the page can't scroll to share the last stretch", () => {
  render(<DocsNav sections={SECTIONS} />)

  scrollTo(2028)
  expect(current()).toBe("#built-in")

  scrollTo(2029)
  expect(current()).toBe("#your-own")

  scrollTo(2199)
  expect(current()).toBe("#existing")
})

test("doesn't read layout while scrolling", () => {
  render(<DocsNav sections={SECTIONS} />)
  const readsAfterMount = layoutReads

  for (const y of [100, 900, 1500, 2100, 2200, 400]) scrollTo(y)

  expect(layoutReads).toBe(readsAfterMount)
  expect(current()).toBe("#get-started")
})

test("handles a burst of scroll events once per frame", () => {
  render(<DocsNav sections={SECTIONS} />)

  act(() => {
    for (const y of [300, 600, 900]) {
      window.scrollY = y
      window.dispatchEvent(new Event("scroll"))
    }
  })
  expect(frames).toHaveLength(1)

  flushFrames()
  expect(current()).toBe("#parts")
})

test("measures again when the window resizes", () => {
  render(<DocsNav sections={SECTIONS} />)
  scrollTo(1200)
  expect(current()).toBe("#parts")

  setLayout(
    { ...tops, "built-in": 1300, "your-own": 2600, existing: 2800 },
    3000
  )
  act(() => {
    window.dispatchEvent(new Event("resize"))
  })
  flushFrames()

  expect(current()).toBe("#built-in")
})

test("measures again when the page's content resizes", () => {
  render(<DocsNav sections={SECTIONS} />)
  const observer = resizeObservers.at(-1)
  expect(observer?.targets).toContain(document.body)

  scrollTo(2199)
  expect(current()).toBe("#existing")

  setLayout(tops, 4000)
  act(() => observer?.callback([], {} as ResizeObserver))
  flushFrames()

  expect(current()).toBe("#built-in")
})

test("keeps a clicked section until the reader scrolls themselves", () => {
  render(<DocsNav sections={SECTIONS} />)

  fireEvent.click(screen.getByRole("link", { name: "Popular devtools" }))
  scrollTo(1200)
  expect(current()).toBe("#existing")

  act(() => {
    window.dispatchEvent(new Event("wheel"))
  })
  flushFrames()
  expect(current()).toBe("#parts")
})
