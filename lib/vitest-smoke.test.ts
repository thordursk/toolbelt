import { expect, test } from "vitest"
import { cn } from "@/lib/utils"

test("vitest resolves the @ alias", () => {
  expect(cn("a", "b")).toBe("a b")
})
