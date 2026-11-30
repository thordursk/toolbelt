import type { MetadataRoute } from "next"

import registry from "@/registry.json"

const PUBLIC_PAGES = ["/", "/why", "/docs", "/demo"]

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PAGES.map((path) => ({
    url: new URL(path, registry.homepage).href,
  }))
}
