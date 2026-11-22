import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  devIndicators: { position: "top-right" },
  experimental: {
    agentUpgrade: "security",
  },
}

export default nextConfig
