import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { BarParts } from "./bar-parts"
import { HeaderShell } from "./header-shell"
import { GitHubLink } from "./github-link"
import { CopyPromptButton } from "./prompt-card"
import { SETUP_PROMPT } from "./setup-prompt"
import { Container, Logo } from "./site"
import { ThemeToggle } from "./theme-toggle"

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
          <div className="flex items-center">
            <GitHubLink />
            <ThemeToggle />
          </div>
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
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[36rem] dot-grid"
        style={{
          backgroundPosition: "center top",
          maskImage:
            "radial-gradient(ellipse 60% 70% at 50% 0%, black, transparent)",
        }}
      />

      <Container className="flex flex-col items-center pt-20 pb-16 text-center sm:pt-32 sm:pb-24">
        <span className="mb-4 text-sm font-medium text-muted-foreground">
          React devtools toolbar · shadcn registry
        </span>
        <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
          All your React devtools in one place
        </h1>
        <p className="mt-6 max-w-xl text-base text-pretty text-muted-foreground sm:text-lg">
          One toolbar, all your tools, one click away. Install it with shadcn
          and make it yours.
        </p>

        <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row">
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

        <div className="mt-16 w-full sm:mt-24">
          <BarParts glow />
        </div>
      </Container>
    </section>
  )
}
