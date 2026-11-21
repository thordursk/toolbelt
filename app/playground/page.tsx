import type { Metadata } from "next"

import { Playground } from "./playground"

export const metadata: Metadata = {
  title: "Playground · toolbelt",
  description:
    "The toolbelt in other kinds of projects: each icon library shadcn offers, other themes, radii and fonts, light and dark",
}

export default function PlaygroundPage() {
  return <Playground />
}
