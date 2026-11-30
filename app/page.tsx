import type { Metadata } from "next"

import registry from "@/registry.json"

import { Devtools } from "./_landing/devtools"
import { Footer } from "./_landing/footer"
import { GITHUB_URL } from "./_landing/github-link"
import { Hero, SiteHeader } from "./_landing/hero"
import { QuickInstall } from "./_landing/quick-install"
import { WhatItIs } from "./_landing/what-it-is"

export const metadata: Metadata = {
  title: "toolbelt · All your React devtools in one place",
  description:
    "A React devtools bar you install with shadcn. Compose the bar and build the tools only your app needs: feature flags, a role switcher, mock data. Viewport, design tokens, performance and screenshots built in.",
  alternates: { canonical: "/" },
}

const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name: "toolbelt",
      url: registry.homepage,
    },
    {
      "@type": "SoftwareSourceCode",
      name: "toolbelt",
      description: metadata.description,
      url: registry.homepage,
      codeRepository: GITHUB_URL,
      programmingLanguage: "TypeScript",
      runtimePlatform: "React",
      author: {
        "@type": "Person",
        name: "Doddi",
        url: "https://x.com/doddiskula",
      },
    },
  ],
}

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(JSON_LD).replace(/</g, "\\u003c"),
        }}
      />
      <SiteHeader />
      <main>
        <Hero />
        <WhatItIs />
        <Devtools />
        <QuickInstall />
      </main>
      <Footer />
    </>
  )
}
