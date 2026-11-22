import * as React from "react"
import { act, cleanup, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"

import {
  Toolbelt,
  ToolbeltTool,
  useToolbelt,
} from "@/registry/toolbelt/toolbar/toolbelt"

class StubResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", StubResizeObserver)
  localStorage.clear()
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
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
