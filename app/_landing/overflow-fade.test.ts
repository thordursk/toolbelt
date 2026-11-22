import { expect, test } from "vitest"

import { fadesFor } from "./overflow-fade"

const SCREENSHOTS = {
  performance: { width: 320, height: 408 },
  viewport: { width: 320, height: 160 },
  screenshot: { width: 260, height: 175 },
  "design-tokens": { width: 440, height: 520 },
}

const HAND_SET_ROOM = { width: 420, height: 280 }
const HAND_SET_PHONE_ROOM = { width: 240, height: 280 }
const MEASURED_ROOM = { width: 421, height: 278 }
const MEASURED_PHONE_ROOM = { width: 236, height: 278 }

test("no fade before the room is measured", () => {
  expect(fadesFor(SCREENSHOTS["design-tokens"], null)).toBe("none")
})

test("fades only the sides a screenshot overflows", () => {
  const room = { width: 300, height: 300 }
  expect(fadesFor({ width: 200, height: 200 }, room)).toBe("none")
  expect(fadesFor({ width: 200, height: 400 }, room)).toMatch(
    /^linear-gradient\(to bottom/
  )
  expect(fadesFor({ width: 400, height: 200 }, room)).toMatch(
    /^linear-gradient\(to right/
  )
  expect(
    fadesFor({ width: 400, height: 400 }, room).split("linear-gradient")
  ).toHaveLength(3)
})

test("the measured room fades each screenshot as the hand-set rooms did", () => {
  Object.values(SCREENSHOTS).forEach((size) => {
    expect(fadesFor(size, MEASURED_ROOM)).toBe(fadesFor(size, HAND_SET_ROOM))
    expect(fadesFor(size, MEASURED_PHONE_ROOM)).toBe(
      fadesFor(size, HAND_SET_PHONE_ROOM)
    )
  })
})
