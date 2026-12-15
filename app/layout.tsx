import { Analytics } from "@vercel/analytics/next"
import type { Metadata } from "next"
import { Geist_Mono, Inter, Outfit } from "next/font/google"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { cn } from "@/lib/utils"
import { SITE_KEYWORDS } from "@/lib/metadata"
import registry from "@/registry.json"

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })

const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" })

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export const metadata: Metadata = {
  metadataBase: new URL(registry.homepage),
  title: "toolbelt · React devtools toolbar for shadcn",
  description:
    "toolbelt is a React devtools toolbar you install with shadcn: one bar for all your devtools, built-in and your own",
  keywords: SITE_KEYWORDS,
  applicationName: "toolbelt",
  authors: [{ name: "Doddi", url: "https://x.com/doddiskula" }],
  creator: "Doddi",
  openGraph: { type: "website", siteName: "toolbelt", locale: "en_US" },
  twitter: { card: "summary_large_image", creator: "@doddiskula" },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        fontMono.variable,
        "font-sans",
        inter.variable,
        outfit.variable
      )}
    >
      <body>
        <ThemeProvider>{children}</ThemeProvider>
        <Analytics />
      </body>
    </html>
  )
}
