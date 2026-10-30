import type { Metadata } from "next"

import { DevToolbelt } from "./dev-toolbelt"
import { Landing } from "./landing"

export const metadata: Metadata = {
  title: "Acme · toolbelt dev",
}

/**
 * Where toolbelt parts and tools are tried out during development: a made-up
 * SaaS landing page, so they meet the kind of page they'll run on. What to
 * check is in the bar's Checks tool
 */
export default function DevPage() {
  return (
    <>
      <Landing />
      <DevToolbelt />
    </>
  )
}
