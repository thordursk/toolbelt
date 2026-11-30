import type { Metadata } from "next"

import { DemoApp } from "./demo-app"
import { DemoToolbelt } from "./demo-toolbelt"
import { AnnouncementBar } from "./feature-flags"

export const metadata: Metadata = {
  title: "toolbelt demo",
  description:
    "The toolbelt React devtools bar in action over a made-up SaaS app, with the built-in tools and a feature flags tool of the app's own",
  alternates: { canonical: "/demo" },
}

export default function DemoPage() {
  return (
    <>
      <AnnouncementBar />
      <DemoApp />
      <DemoToolbelt />
    </>
  )
}
