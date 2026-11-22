import type { Metadata } from "next"

import { PageSketch } from "@/app/_landing/page-sketch"

import { CompareToolbelt } from "./compare-toolbelt"

export const metadata: Metadata = {
  title: "toolbelt · with toolbelt",
  robots: { index: false },
}

export default function ComparePage() {
  return (
    <div className="h-svh overflow-hidden bg-background">
      <style>{"html, body { overflow: hidden; }"}</style>
      <PageSketch />
      <CompareToolbelt />
    </div>
  )
}
