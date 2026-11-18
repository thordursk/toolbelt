import type { Metadata } from "next"

import { PageSketch } from "@/app/_landing/page-sketch"

import { CompareToolbelt } from "./compare-toolbelt"

export const metadata: Metadata = {
  title: "toolbelt · with toolbelt",
  // Shown inside the landing page's comparison, not a page of its own
  robots: { index: false },
}

/**
 * The "with toolbelt" side of the landing page's comparison: the same page
 * sketch, with the real toolbelt running over it. The landing page frames it
 */
export default function ComparePage() {
  return (
    // One screen, never scrolled: the frame shows the page at its own size,
    // and the toolbelt's padding for its bar would otherwise add a scroll
    <div className="h-svh overflow-hidden bg-background">
      <style>{"html, body { overflow: hidden; }"}</style>
      <PageSketch />
      <CompareToolbelt />
    </div>
  )
}
