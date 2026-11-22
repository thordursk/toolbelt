import type { Metadata } from "next"

import { PageSketch } from "@/app/_landing/page-sketch"

import { ManyToolsToolbelt } from "./many-tools-toolbelt"

export const metadata: Metadata = {
  title: "toolbelt · many tools",
  robots: { index: false },
}

export default function ManyToolsPage() {
  return (
    <div className="min-h-svh bg-background">
      <PageSketch />
      <ManyToolsToolbelt />
    </div>
  )
}
