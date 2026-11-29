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

const ENTER =
  "animate-in fade-in slide-in-from-bottom-3 blur-in-[6px] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-backwards motion-reduce:animate-none"

const NAV = [
  { label: "Why", href: "/why" },
  { label: "Docs", href: "/docs" },
  { label: "Demo", href: "/demo" },
]

export function SiteHeader() {
  return (
    <header className="pointer-events-none sticky top-0 z-40 h-(--header-height) px-4 pt-3">
      <HeaderShell>
        <Link
          href="/"
          className="flex items-center gap-2 font-wordmark font-semibold tracking-tight"
        >
          <Logo className="size-5" />
          toolbelt
        </Link>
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
    <section className="relative -mt-(--header-height) overflow-hidden pt-(--header-height)">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[36rem] animate-in dot-grid duration-1000 fill-mode-backwards fade-in motion-reduce:animate-none"
        style={{
          backgroundPosition: "center top",
          maskImage:
            "radial-gradient(ellipse 60% 70% at 50% 0%, black, transparent)",
        }}
      />

      <Container className="flex flex-col items-center pt-20 pb-16 text-center sm:pt-32 sm:pb-24">
        <h1
          className={cn(
            "max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-6xl",
            ENTER
          )}
        >
          All your devtools in one place
        </h1>
        <p
          className={cn(
            "mt-6 max-w-xl text-base text-pretty text-muted-foreground sm:text-lg",
            ENTER,
            "delay-100"
          )}
        >
          One bar, all your tools, one click away.
        </p>

        <div
          className={cn(
            "mt-10 flex flex-col items-center gap-3 sm:flex-row",
            ENTER,
            "delay-200"
          )}
        >
          <CopyPromptButton
            text={SETUP_PROMPT}
            label="Copy setup prompt"
            size="lg"
            className="h-10 rounded-full px-5 has-data-[icon=inline-start]:pl-4"
          />
          <Link
            href="/demo"
            className={cn(
              buttonVariants({ variant: "ghost", size: "lg" }),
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

        <div className={cn("mt-16 w-full sm:mt-24", ENTER, "delay-350")}>
          <BarParts glow />
        </div>
      </Container>
    </section>
  )
}
