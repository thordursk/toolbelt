import type { Metadata } from "next"

import { pageMetadata, SITE_KEYWORDS } from "@/lib/metadata"
import registry from "@/registry.json"

import { Devtools } from "./_landing/devtools"
import { Footer } from "./_landing/footer"
import { GITHUB_URL } from "./_landing/github-link"
import { Hero, SiteHeader } from "./_landing/hero"
import { QuickInstall } from "./_landing/quick-install"
import { WhatItIs } from "./_landing/what-it-is"

const DESCRIPTION =
  "toolbelt is a React devtools toolbar you install with shadcn. One bar for all your devtools: viewport, design tokens, performance and screenshots built in, plus tools of your own like feature flags or a role switcher."

export const metadata: Metadata = pageMetadata({
  title: "toolbelt · React devtools toolbar for shadcn",
  description: DESCRIPTION,
  path: "/",
})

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
      alternateName: ["toolbelt react", "toolbelt shadcn"],
      description: DESCRIPTION,
      keywords: SITE_KEYWORDS.join(", "),
      url: registry.homepage,
      codeRepository: GITHUB_URL,
      programmingLanguage: "TypeScript",
      runtimePlatform: "React",
      license: "https://opensource.org/licenses/MIT",
      author: {
        "@type": "Person",
        name: "Doddi",
        url: "https://x.com/doddiskula",
      },
    },
    {
      "@type": "SoftwareApplication",
      name: "toolbelt",
      alternateName: ["toolbelt react", "toolbelt shadcn"],
      description: DESCRIPTION,
      url: registry.homepage,
      applicationCategory: "DeveloperApplication",
      applicationSubCategory: "React devtools toolbar",
      operatingSystem: "Web",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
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
