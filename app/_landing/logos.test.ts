import { expect, test } from "vitest"

import {
  DISK_GAP,
  DISK_HEIGHT,
  DISK_RY,
  DISK_SHADOW_DROP,
  DISK_STACK_HEIGHT,
  DISKS,
} from "./logos"

test("the disks are a disk's height and a gap apart", () => {
  expect(DISKS).toHaveLength(3)
  DISKS.slice(1).forEach((top, index) => {
    expect(top - DISKS[index]).toBe(DISK_HEIGHT + DISK_GAP)
  })
})

test("the stack, shadow included, is centred on the 64 tile", () => {
  const lid = DISKS[0] - DISK_RY
  const shadowBottom = DISKS[2] + DISK_HEIGHT + DISK_RY + DISK_SHADOW_DROP
  expect(shadowBottom - lid).toBe(DISK_STACK_HEIGHT)
  expect(lid).toBe(64 - shadowBottom)
})

test("the derived disks sit within a quarter unit of the old hand-placed ones", () => {
  const handPlaced = [18, 27.5, 37]
  DISKS.forEach((top, index) => {
    expect(Math.abs(top - handPlaced[index])).toBeLessThanOrEqual(0.25)
  })
})
