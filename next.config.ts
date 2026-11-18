import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // The default bottom-left corner sits on the toolbelt
  devIndicators: { position: "top-right" },
  experimental: {
    agentUpgrade: "security",
  },
}

export default nextConfig
