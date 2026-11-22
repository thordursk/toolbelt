import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"

import { CopyButton } from "./copy-button"
import { CopyPromptButton } from "./prompt-card"
import { COPY_FEEDBACK_MS } from "./use-copy"

const writeText = vi.fn<(text: string) => Promise<void>>()

beforeEach(() => {
  vi.useFakeTimers()
  writeText.mockReset()
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText },
  })
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const click = async (element: HTMLElement) => {
  await act(async () => {
    fireEvent.click(element)
  })
}

describe("CopyButton", () => {
  test("shows it copied, then goes back after the timeout", async () => {
    writeText.mockResolvedValue()
    render(<CopyButton text="pnpm add toolbelt" label="Copy code" />)

    await click(screen.getByRole("button", { name: "Copy code" }))

    expect(writeText).toHaveBeenCalledWith("pnpm add toolbelt")
    expect(screen.getByRole("button", { name: "Copied" })).toBeDefined()

    act(() => vi.advanceTimersByTime(COPY_FEEDBACK_MS - 1))
    expect(screen.getByRole("button", { name: "Copied" })).toBeDefined()

    act(() => vi.advanceTimersByTime(1))
    expect(screen.getByRole("button", { name: "Copy code" })).toBeDefined()
  })

  test("says it couldn't copy when the clipboard refuses", async () => {
    writeText.mockRejectedValue(new DOMException("Denied", "NotAllowedError"))
    render(<CopyButton text="pnpm add toolbelt" label="Copy code" />)

    await click(screen.getByRole("button", { name: "Copy code" }))

    expect(screen.getByRole("button", { name: "Couldn't copy" })).toBeDefined()

    act(() => vi.advanceTimersByTime(COPY_FEEDBACK_MS))
    expect(screen.getByRole("button", { name: "Copy code" })).toBeDefined()
  })

  test("says it couldn't copy when there is no clipboard", async () => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: undefined,
    })
    render(<CopyButton text="pnpm add toolbelt" label="Copy code" />)

    await click(screen.getByRole("button", { name: "Copy code" }))

    expect(screen.getByRole("button", { name: "Couldn't copy" })).toBeDefined()
  })
})

describe("CopyPromptButton", () => {
  test("shows it copied, then goes back after the timeout", async () => {
    writeText.mockResolvedValue()
    render(<CopyPromptButton text="Set up toolbelt" label="Copy prompt" />)

    await click(screen.getByRole("button", { name: "Copy prompt" }))

    expect(writeText).toHaveBeenCalledWith("Set up toolbelt")
    expect(screen.getByRole("button", { name: /^Copied/ })).toBeDefined()
    expect(screen.getByRole("status").textContent).toBe("Copied")

    act(() => vi.advanceTimersByTime(COPY_FEEDBACK_MS))
    expect(screen.getByRole("button", { name: "Copy prompt" })).toBeDefined()
    expect(screen.getByRole("status").textContent).toBe("")
  })

  test("says it couldn't copy when the clipboard refuses", async () => {
    writeText.mockRejectedValue(new DOMException("Denied", "NotAllowedError"))
    render(<CopyPromptButton text="Set up toolbelt" label="Copy prompt" />)

    await click(screen.getByRole("button", { name: "Copy prompt" }))

    expect(screen.getByRole("button", { name: /^Couldn't copy/ })).toBeDefined()
    expect(screen.getByRole("status").textContent).toBe("Couldn't copy")

    act(() => vi.advanceTimersByTime(COPY_FEEDBACK_MS))
    expect(screen.getByRole("button", { name: "Copy prompt" })).toBeDefined()
  })
})
