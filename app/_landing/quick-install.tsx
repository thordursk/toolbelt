import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"

import { CopyPromptButton, PromptCard } from "./prompt-card"
import { SETUP_PROMPT } from "./setup-prompt"
import { Container, SectionHeading } from "./site"

export function QuickInstall() {
  return (
    <section id="install" className="scroll-mt-14 py-16 sm:py-24">
      <Container className="grid gap-12 lg:grid-cols-[2fr_3fr] lg:gap-16">
        <div className="flex flex-col gap-6 lg:sticky lg:top-28 lg:self-start">
          <SectionHeading title="Let your agent set it up">
            One prompt picks your tools, sets them up, and suggests more for
            your app.
          </SectionHeading>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <CopyPromptButton
              text={SETUP_PROMPT}
              label="Copy setup prompt"
              size="lg"
              className="h-10 rounded-full px-5 has-data-[icon=inline-start]:pl-4"
            />
            <Link
              href="/docs"
              className="group inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Read the docs
              <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        <PromptCard
          prompt={SETUP_PROMPT}
          title="Paste into Claude Code, Cursor, Codex…"
          collapsed
          copyButton="icon"
        />
      </Container>
    </section>
  )
}
