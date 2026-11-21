import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { BarParts } from "./bar-parts"
import { HeaderShell } from "./header-shell"
import { CopyPromptButton } from "./prompt-card"
import { SETUP_PROMPT } from "./setup-prompt"
import { Container, Logo } from "./site"
import { ThemeToggle } from "./theme-toggle"

const NAV = [
  { label: "Docs", href: "/docs" },
  { label: "Live demo", href: "/demo" },
  { label: "Playground", href: "/playground" },
]

export function SiteHeader() {
  return (
    // Bare over the top of the page, then a pill that floats over it once it
    // scrolls; the strip around it lets clicks through
    <header className="pointer-events-none sticky top-0 z-40 px-4 pt-3">
      <HeaderShell>
        <Link
          href="/"
          className="flex items-center gap-2 font-semibold tracking-tight"
        >
          <Logo className="size-5" />
          toolbelt
        </Link>
        {/* The links as plain text, then the theme toggle at the far end,
            whose own padding makes up most of the gap before it */}
        <nav className="flex items-center gap-2 text-sm">
          <div className="flex items-center gap-5">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </div>
          <ThemeToggle />
        </nav>
      </HeaderShell>
    </header>
  )
}

export function Hero() {
  return (
    // Reaching up behind the floating header (its 4.25rem pulled back, then
    // padded so the content clears it), so the dot grid starts at the top
    <section className="relative -mt-17 overflow-hidden pt-17">
      {/* The toolbelt's dot grid (as behind the Viewport tool's frame),
          fading out under the heading */}
      <div
        aria-hidden="true"
        // The border colour in dark mode; darker in light mode, where the
        // border colour all but vanishes against the page
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[36rem] [--dot:color-mix(in_oklch,var(--foreground)_18%,transparent)] dark:[--dot:var(--border)]"
        style={{
          backgroundImage:
            "radial-gradient(circle, var(--dot) 1px, transparent 1.5px)",
          backgroundSize: "20px 20px",
          backgroundPosition: "center top",
          maskImage:
            "radial-gradient(ellipse 60% 70% at 50% 0%, black, transparent)",
        }}
      />

      {/* The heading, its line and the buttons, then the bar under them */}
      <Container className="flex flex-col items-center pt-20 pb-16 text-center sm:pt-32 sm:pb-24">
        <h1 className="max-w-3xl text-4xl font-semibold tracking-tighter text-balance sm:text-6xl">
          All your devtools in one place
        </h1>
        <p className="mt-6 max-w-xl text-base text-pretty text-muted-foreground sm:text-lg">
          One bar, all your tools, one click away.
        </p>

        <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row">
          <CopyPromptButton
            text={SETUP_PROMPT}
            label="Copy setup prompt"
            size="lg"
            // A flat solid pill. The button's own icon padding is 8px; this
            // keeps the icon off the rounded end, a little under the text
            // side's 20px
            className="h-10 rounded-full px-5 has-data-[icon=inline-start]:pl-4"
          />
          <Link
            href="/demo"
            className={cn(
              buttonVariants({ variant: "ghost", size: "lg" }),
              // As the copy button's icon side: off the rounded end
              "group h-10 rounded-full px-5 text-muted-foreground has-data-[icon=inline-end]:pr-4"
            )}
          >
            Try the live demo
            <ArrowRightIcon
              data-icon="inline-end"
              className="transition-transform group-hover:translate-x-0.5"
            />
          </Link>
        </div>

        {/* The bar itself, each part with a note and an arrow to it, as the
            docs draw it */}
        <div className="mt-16 w-full sm:mt-24">
          <BarParts />
        </div>
      </Container>
    </section>
  )
}
