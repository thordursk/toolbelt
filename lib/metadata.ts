import type { Metadata } from "next"

export const SITE_KEYWORDS = [
  "toolbelt",
  "toolbelt react",
  "toolbelt shadcn",
  "React devtools",
  "React developer tools",
  "React toolbar",
  "React dev toolbar",
  "shadcn devtools",
  "shadcn toolbar",
  "shadcn/ui",
  "shadcn registry",
  "devtools",
  "developer toolbar",
  "dev toolbar",
  "Next.js devtools",
  "Next.js toolbar",
]

export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string
  description: string
  path: string
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: "toolbelt",
      locale: "en_US",
      url: path,
      title,
      description,
    },
    twitter: {
      card: "summary_large_image",
      creator: "@doddiskula",
      title,
      description,
    },
  }
}
