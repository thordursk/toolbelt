import type { Metadata } from "next"

import { pageMetadata } from "@/lib/metadata"

import { DemoApp } from "./demo-app"
import { DemoToolbelt } from "./demo-toolbelt"
import { AnnouncementBar } from "./feature-flags"

export const metadata: Metadata = pageMetadata({
  title: "Demo · toolbelt React devtools toolbar",
  description:
    "Try the toolbelt React devtools toolbar live over a made-up SaaS app, with the built-in tools and a feature flags tool of the app's own",
  path: "/demo",
})

export default function DemoPage() {
  return (
    <>
      <AnnouncementBar />
      <DemoApp />
      <DemoToolbelt />
    </>
  )
}
