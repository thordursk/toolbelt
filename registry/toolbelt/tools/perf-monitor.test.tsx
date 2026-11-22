import * as React from "react"
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"

import { usePerfSnapshot } from "@/registry/toolbelt/tools/perf-monitor"

vi.hoisted(() => {
  Object.assign(window, {
    __REACT_DEVTOOLS_GLOBAL_HOOK__: {
      supportsFiber: true,
      inject: () => 1,
      checkDCE: () => {},
      onScheduleFiberRoot: () => {},
      onCommitFiberRoot: () => {},
      onCommitFiberUnmount: () => {},
      onPostCommitFiberRoot: () => {},
    },
  })
})

class StubPerformanceObserver {
  static supportedEntryTypes: string[] = []
  observe() {}
  disconnect() {}
}

beforeEach(() => {
  vi.stubGlobal("PerformanceObserver", StubPerformanceObserver)
  vi.useFakeTimers({ toFake: ["setInterval", "clearInterval"] })
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

function CommitTotal() {
  const { commits } = usePerfSnapshot()
  return (
    <output data-testid="total">
      {commits.available ? commits.total : "unavailable"}
    </output>
  )
}

function App() {
  const [count, setCount] = React.useState(0)
  return (
    <button type="button" onClick={() => setCount(count + 1)}>
      {count}
    </button>
  )
}

const tick = () => act(() => vi.advanceTimersByTime(1000))
const total = () => screen.getByTestId("total").textContent

test("counts an app commit right after a snapshot, but not the snapshot's own commits", () => {
  render(
    <>
      <CommitTotal />
      <App />
    </>
  )

  tick()
  expect(total()).toBe("0")

  tick()
  fireEvent.click(screen.getByRole("button"))
  tick()
  expect(total()).toBe("1")

  tick()
  tick()
  tick()
  expect(total()).toBe("1")

  fireEvent.click(screen.getByRole("button"))
  fireEvent.click(screen.getByRole("button"))
  tick()
  expect(total()).toBe("3")
})

function Toolbelt({ window }: { window: boolean }) {
  return (
    <>
      <CommitTotal />
      {window && <CommitTotal />}
    </>
  )
}

test("in strict mode, a reader that mounts later doesn't swallow the next app commit", () => {
  const { rerender } = render(
    <React.StrictMode>
      <Toolbelt window={false} />
      <App />
    </React.StrictMode>
  )
  tick()
  const before = Number(screen.getAllByTestId("total")[0].textContent)

  rerender(
    <React.StrictMode>
      <Toolbelt window />
      <App />
    </React.StrictMode>
  )
  fireEvent.click(screen.getByRole("button"))
  tick()
  tick()
  for (const output of screen.getAllByTestId("total"))
    expect(output.textContent).toBe(String(before + 2))
})
