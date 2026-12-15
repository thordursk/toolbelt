import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"

import { pageMetadata } from "@/lib/metadata"

import { BarParts } from "../_landing/bar-parts"
import { Footer } from "../_landing/footer"
import { SiteHeader } from "../_landing/hero"
import { CopyPromptButton } from "../_landing/prompt-card"
import { SETUP_PROMPT } from "../_landing/setup-prompt"
import { Container } from "../_landing/site"
import { ReviewFigure } from "./review"
import { StatesFigure } from "./states"
import { ThrownFigure } from "./thrown"

export const metadata: Metadata = pageMetadata({
  title: "Why toolbelt · A React devtools toolbar for reviewing your app",
  description:
    "Agents write the code, but you still have to check it. Why the small React devtools you build for reviewing your app are worth keeping, in one toolbar, for the whole team.",
  path: "/why",
})

function H2({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mt-8 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
      {children}
    </h2>
  )
}

export default function WhyPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <Container className="pt-12 sm:pt-20">
          <article className="mx-auto flex max-w-2xl flex-col gap-5 text-base leading-7 text-pretty text-foreground/80 sm:text-[1.0625rem] sm:leading-8">
            <header className="mb-4 flex flex-col gap-4">
              <span className="text-sm font-medium text-muted-foreground">
                Why toolbelt
              </span>
              <h1 className="text-3xl leading-tight font-semibold tracking-tight text-balance text-foreground sm:text-5xl">
                Agents write the code. You still have to check it.
              </h1>
            </header>

            <p>
              Coding agents can build a feature in minutes and even click
              through it themselves. But someone still has to use it the way
              your users will: go through every state and every flow, and judge
              whether it actually feels right. That&apos;s you, and there&apos;s
              more to check than ever.
            </p>

            <H2>One feature, many states</H2>
            <p>
              A list can be empty, loading, full or broken. You might be an
              admin or a guest, on a laptop or a phone. Getting to each state by
              hand is slow.
            </p>
            <div className="my-8 sm:my-12">
              <StatesFigure />
            </div>

            <H2>Quick tools get thrown away</H2>
            <p>
              So you ask your agent for a button that switches your role, or a
              toggle that fakes an empty list. Then the work gets merged, the
              tool is gone, and next week someone builds it again.
            </p>
            <div className="my-8 sm:my-12">
              <ThrownFigure />
            </div>

            <H2>Keep them in one place</H2>
            <p>
              toolbelt is a small bar at the edge of your app that only shows up
              in development. Your tools live there, next to devtools you
              already use like TanStack Query or React Scan.
            </p>
            <div className="my-8 sm:my-12 lg:-mx-16">
              <BarParts />
            </div>
            <p>
              The tools sit in your repo, so the whole team gets them and your
              agent can build the next one the same way. toolbelt installs with
              shadcn, so its code is yours too.
            </p>

            <H2>What a review looks like</H2>
            <div className="my-8 sm:my-12">
              <ReviewFigure />
            </div>
            <p>
              Every step is a click, not a detour. This is just one way to work.
              Your team&apos;s tools and steps will look different.
            </p>

            <aside className="mt-12 flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <h2 className="text-xl font-semibold tracking-tight text-foreground">
                  Try it in your app
                </h2>
                <p className="text-muted-foreground">
                  Paste one prompt into your agent. It asks which tools you
                  want, sets up the bar and suggests tools for your app.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                <CopyPromptButton
                  text={SETUP_PROMPT}
                  label="Copy setup prompt"
                  size="lg"
                  className="h-10 rounded-full px-5 has-data-[icon=inline-start]:pl-4"
                />
                <Link
                  href="/demo"
                  className="group inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  Try the live demo
                  <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </aside>
          </article>
        </Container>
      </main>
      <Footer />
    </>
  )
}
