import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { Playground } from "./playground"

export const metadata: Metadata = {
  title: "Playground · toolbelt",
  description:
    "The toolbelt in other kinds of projects: each icon library shadcn offers, other themes, radii and fonts, light and dark",
  robots: { index: false },
}

/** For development only: not linked from the site, and not served by it */
export default function PlaygroundPage() {
  if (process.env.NODE_ENV !== "development") notFound()
  return <Playground />
}
