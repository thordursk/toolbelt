import { act, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, test, vi } from "vitest"

import {
  ScreenshotInfo,
  applyPinnedShift,
  markPinned,
  pinnedShift,
} from "@/registry/toolbelt/tools/screenshot"
import { TOOLBELT_FRAME_ATTRIBUTE } from "@/registry/toolbelt/toolbar/toolbelt"

const rectAt = (x: number, y: number) =>
  ({
    left: x,
    top: y,
    x,
    y,
    width: 100,
    height: 50,
    right: x + 100,
    bottom: y + 50,
    toJSON: () => ({}),
  }) as DOMRect

afterEach(() => {
  document.body.innerHTML = ""
  document.head.innerHTML = ""
})

describe("pinnedShift", () => {
  test("moves a fixed element down and across by the scroll", () => {
    expect(
      pinnedShift("fixed", { x: 0, y: 0 }, { x: 0, y: 0 }, { x: 30, y: 700 })
    ).toEqual({ x: 30, y: 700 })
  })

  test("moves a stuck sticky element from where it'd sit unstuck to where it is", () => {
    expect(
      pinnedShift("sticky", { x: 0, y: 0 }, { x: 0, y: -650 }, { x: 0, y: 700 })
    ).toEqual({ x: 0, y: 650 })
  })

  test("leaves a sticky element that isn't stuck where it is", () => {
    expect(
      pinnedShift(
        "sticky",
        { x: 10, y: 400 },
        { x: 10, y: 400 },
        { x: 0, y: 700 }
      )
    ).toEqual({ x: 0, y: 0 })
  })
})

describe("applyPinnedShift", () => {
  test("adds the shift to a fixed clone's insets and drops the opposite ones", () => {
    const { style } = document.createElement("div")
    Object.assign(style, {
      position: "fixed",
      top: "668px",
      left: "0px",
      bottom: "0px",
      right: "0px",
    })
    applyPinnedShift(style, "fixed", { x: 0, y: 900 })
    expect(style.top).toBe("1568px")
    expect(style.left).toBe("0px")
    expect(style.bottom).toBe("auto")
    expect(style.right).toBe("auto")
    expect(style.position).toBe("fixed")
  })

  test("offsets a sticky clone relatively, so it keeps its place in the flow", () => {
    const { style } = document.createElement("div")
    Object.assign(style, { position: "sticky", top: "0px" })
    applyPinnedShift(style, "sticky", { x: 0, y: 650 })
    expect(style.position).toBe("relative")
    expect(style.top).toBe("650px")
    expect(style.left).toBe("0px")
  })
})

describe("markPinned", () => {
  test("marks fixed and stuck sticky elements, then unmarks them", () => {
    document.body.innerHTML = `
      <header id="sticky" style="position: sticky; top: 0"></header>
      <div id="fixed" style="position: fixed; top: 0"></div>
      <div id="static"></div>
      <div id="unstuck" style="position: sticky; top: 0"></div>
    `
    const byId = (id: string) => document.getElementById(id)!
    vi.spyOn(byId("sticky"), "getBoundingClientRect").mockImplementation(
      function (this: HTMLElement) {
        return this.hasAttribute("data-toolbelt-unstick")
          ? rectAt(0, -650)
          : rectAt(0, 0)
      }
    )
    vi.spyOn(byId("fixed"), "getBoundingClientRect").mockReturnValue(
      rectAt(12, 12)
    )
    vi.spyOn(byId("unstuck"), "getBoundingClientRect").mockReturnValue(
      rectAt(0, 300)
    )

    const unmark = markPinned(document, { x: 0, y: 700 })

    expect(byId("sticky").getAttribute("data-toolbelt-shift")).toBe("0 650")
    expect(byId("fixed").getAttribute("data-toolbelt-shift")).toBe("0 700")
    expect(byId("static").hasAttribute("data-toolbelt-shift")).toBe(false)
    expect(byId("unstuck").hasAttribute("data-toolbelt-shift")).toBe(false)
    expect(byId("sticky").hasAttribute("data-toolbelt-unstick")).toBe(false)
    expect(byId("sticky").getAttribute("style")).toBe(
      "position: sticky; top: 0"
    )
    expect(document.head.querySelector("style")).toBeNull()

    unmark()
    expect(document.querySelector("[data-toolbelt-shift]")).toBeNull()
  })

  test("leaves sticky elements inside their own scroll container alone", () => {
    document.body.innerHTML = `
      <aside style="overflow: auto">
        <h2 id="heading" style="position: sticky; top: 0"></h2>
      </aside>
    `
    const heading = document.getElementById("heading")!
    vi.spyOn(heading, "getBoundingClientRect").mockImplementation(function (
      this: HTMLElement
    ) {
      return this.hasAttribute("data-toolbelt-unstick")
        ? rectAt(0, -200)
        : rectAt(0, 0)
    })
    markPinned(document, { x: 0, y: 700 })
    expect(heading.hasAttribute("data-toolbelt-shift")).toBe(false)
  })

  test("leaves the toolbelt's own UI alone", () => {
    document.body.innerHTML = `
      <div data-toolbelt-ui><div id="bar" style="position: fixed"></div></div>
    `
    markPinned(document, { x: 0, y: 700 })
    expect(
      document.getElementById("bar")!.hasAttribute("data-toolbelt-shift")
    ).toBe(false)
  })
})

describe("ScreenshotInfo", () => {
  const framedText = /The app is framed/

  test("follows the Viewport tool framing and unframing the app while open", async () => {
    render(<ScreenshotInfo />)
    expect(screen.queryByText(framedText)).toBeNull()

    const frame = document.createElement("iframe")
    frame.setAttribute(TOOLBELT_FRAME_ATTRIBUTE, "")
    await act(async () => {
      document.body.append(frame)
    })
    expect(screen.getByText(framedText)).toBeTruthy()

    await act(async () => {
      frame.remove()
    })
    expect(screen.queryByText(framedText)).toBeNull()
  })

  test("no longer warns that fixed and sticky elements are misplaced", () => {
    render(<ScreenshotInfo />)
    expect(screen.queryByText(/fixed and sticky/)).toBeNull()
  })
})
