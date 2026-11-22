import { cleanup, render } from "@testing-library/react"
import { afterEach, beforeAll, expect, test } from "vitest"

import {
  TOOLBELT_BAR_SIZE,
  TOOLBELT_GEOMETRY,
  TOOLBELT_RESERVED_SIZE,
  Toolbelt,
  ToolbeltBar,
  ToolbeltReadout,
  ToolbeltReadouts,
  ToolbeltTool,
  ToolbeltTools,
} from "@/registry/toolbelt/toolbar/toolbelt"

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
})

afterEach(() => {
  cleanup()
  localStorage.clear()
})

function renderToolbelt() {
  return render(
    <Toolbelt storageKey="test" defaultSettings={{ reserveSpace: true }}>
      <ToolbeltBar>
        <ToolbeltReadouts>
          <ToolbeltReadout id="fps" label="Frame rate">
            60 fps
          </ToolbeltReadout>
        </ToolbeltReadouts>
        <ToolbeltTools>
          <ToolbeltTool id="tool" label="Tool" icon={null}>
            Content
          </ToolbeltTool>
        </ToolbeltTools>
      </ToolbeltBar>
    </Toolbelt>
  )
}

const slot = (name: string) =>
  document.querySelector<HTMLElement>(`[data-slot=${name}]`)!

test("the toolbelt's UI gets a custom property for each geometry constant", () => {
  renderToolbelt()
  for (const name of [
    "toolbelt-bar",
    "toolbelt-reserved-space",
    "toolbelt-window-layer",
  ]) {
    const style = getComputedStyle(slot(name))
    for (const [key, px] of Object.entries(TOOLBELT_GEOMETRY)) {
      expect(style.getPropertyValue(`--toolbelt-${key}`).trim()).toBe(`${px}px`)
    }
  }
})

test("the exported sizes are the geometry's", () => {
  const { dock, inset, bar, reserved } = TOOLBELT_GEOMETRY
  expect(TOOLBELT_BAR_SIZE).toBe(bar)
  expect(TOOLBELT_RESERVED_SIZE).toBe(reserved)
  expect(bar).toBe(dock + inset)
  expect(reserved).toBe(dock + inset * 2)
})

test("classes only size themselves by geometry the constants define", () => {
  renderToolbelt()
  const used = new Set(
    Array.from(document.querySelectorAll("[class]"), (element) =>
      Array.from(
        element.getAttribute("class")!.matchAll(/\(--toolbelt-([a-z]+)\)/g),
        ([, name]) => name
      )
    ).flat()
  )
  expect(used.size).toBeGreaterThan(0)
  expect([...used].filter((name) => !(name in TOOLBELT_GEOMETRY))).toEqual([])
})
