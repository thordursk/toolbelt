import type { Metadata } from "next"

import "./demo.css"
import { DemoToolbelt } from "./demo-toolbelt"
import { AnnouncementBar } from "./feature-flags"
import { Landing } from "./landing"

export const metadata: Metadata = {
  title: "toolbelt demo",
  description:
    "The toolbelt in action over a made-up SaaS landing page, with the built-in tools and a feature flags tool of the app's own",
}

/**
 * The public demo: the toolbelt over a made-up SaaS landing page, so visitors
 * see it on the kind of page it'll run on. Also where parts and tools are
 * tried out during development
 */
export default function DemoPage() {
  return (
    <>
      <AnnouncementBar />
      <Landing />
      <DemoToolbelt />
    </>
  )
}
