import type { Metadata } from "next"

import { BuiltInTools } from "./_landing/built-in-tools"
import { Devtools } from "./_landing/devtools"
import { Footer } from "./_landing/footer"
import { Hero, SiteHeader } from "./_landing/hero"
import { QuickInstall } from "./_landing/quick-install"
import { WhatItIs } from "./_landing/what-it-is"

export const metadata: Metadata = {
  title: "toolbelt · All your devtools in one place",
  description:
    "Install it with shadcn, compose the bar, and build the tools only your app needs: feature flags, a role switcher, mock data. Viewport, design tokens, performance and screenshots built in.",
}

export default function Page() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <WhatItIs />
        <Devtools />
        <BuiltInTools />
        <QuickInstall />
      </main>
      <Footer />
    </>
  )
}
