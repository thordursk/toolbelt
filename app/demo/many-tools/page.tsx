import type { Metadata } from "next"

import { PageSketch } from "@/app/_landing/page-sketch"

import { ManyToolsToolbelt } from "./many-tools-toolbelt"

export const metadata: Metadata = {
  title: "toolbelt · many tools",
  // A test page for the bar's layout, not one to find
  robots: { index: false },
}

/**
 * The toolbelt with 24 empty tools, for testing how the bar, its More menu
 * and the settings lay out when there are far more tools than room
 */
export default function ManyToolsPage() {
  return (
    <div className="min-h-svh bg-background">
      <PageSketch />
      <ManyToolsToolbelt />
    </div>
  )
}
