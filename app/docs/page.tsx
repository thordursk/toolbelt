import type { Metadata } from "next"
import { BarParts } from "../_landing/bar-parts"
import { CodeBlock } from "../_landing/code-block"
import { CopyButton } from "../_landing/copy-button"
import { Footer } from "../_landing/footer"
import { SiteHeader } from "../_landing/hero"
import { LIBRARY_TOOLS, libraryToolPrompt } from "../_landing/library-tools"
import { BuiltInToolDocs } from "./built-in-tools"
import { DocsNav } from "./docs-nav"
import { PromptCard } from "../_landing/prompt-card"
import { ShortcutShowcase } from "../_landing/shortcut-showcase"
import { SETUP_PROMPT } from "../_landing/setup-prompt"
import { Container, ItemList, PageSection } from "../_landing/site"

export const metadata: Metadata = {
  title: "Docs · toolbelt",
  description:
    "How toolbelt works: add the React devtools bar with shadcn, then use the built-in tools, build your own, and move in the ones you already use.",
  alternates: { canonical: "/docs" },
}

const SECTIONS = [
  { id: "get-started", label: "Get started" },
  { id: "parts", label: "How the bar works" },
  { id: "built-in", label: "Built-in tools" },
  { id: "your-own", label: "Your own tools" },
  { id: "existing", label: "Popular devtools" },
]

const YOUR_TOOL = `"use client"

import { FlagIcon } from "lucide-react"

import { ToolbeltTool } from "@/components/toolbelt/toolbelt"

export function FeatureFlagsTool() {
  return (
    <ToolbeltTool id="flags" label="Flags" icon={<FlagIcon />}>
      <FeatureFlagsPanel />
    </ToolbeltTool>
  )
}`

const ASK_FOR = [
  "Add a toolbelt tool that overrides our feature flags, with a readout of how many are on",
  "Add a toolbelt tool that switches the signed-in user between our roles",
  "Add a toolbelt tool that points the app at the local, staging or production API",
]

const EXISTING = `import { ReactQueryDevtoolsPanel } from "@tanstack/react-query-devtools"
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools"

<ToolbeltTools>
  <ToolbeltTool id="query" label="Query" icon={<DatabaseIcon />}>
    <ReactQueryDevtoolsPanel />
  </ToolbeltTool>
  <ToolbeltTool id="router" label="Router" icon={<RouteIcon />}>
    <TanStackRouterDevtoolsPanel />
  </ToolbeltTool>
  {/* …the built-in tools and yours */}
</ToolbeltTools>`

const INTRO =
  "toolbelt is a developer toolbar you own: one bar for every devtool, installed into your project with shadcn, so you and your agent can read it and change it."

const LEDES: Record<string, string> = {
  "get-started":
    "Paste this into your coding agent. It asks which tools you want, sets up the bar, and suggests tools for your app. Then press ⌘. to hide and show it.",
  parts:
    "A grip to move the bar to any edge of the page, live readouts, a button per tool, and settings at the end.",
  "built-in": "Tools for the jobs every app has. Copy a prompt to add one.",
  "your-own":
    "The tools worth having are the ones only your app needs. A tool is an id, a label, an icon and your content. It gets a button, a window that remembers where it was, and a place in the settings.",
  existing:
    "Anything that renders a panel fits in a tool, and opens from the bar like the rest. Copy a prompt for your agent: it installs the devtool if it's missing, or moves it into the bar if it's already there.",
}

function Section({ id, children }: { id: string; children: React.ReactNode }) {
  const title = SECTIONS.find((section) => section.id === id)?.label
  return (
    <PageSection id={id} title={title} lede={LEDES[id]}>
      {children}
    </PageSection>
  )
}

export default function DocsPage() {
  return (
    <>
      <SiteHeader />
      <Container className="grid gap-12 pt-12 pb-24 sm:pt-16 sm:pb-32 lg:grid-cols-[11rem_minmax(0,1fr)] lg:gap-16">
        <DocsNav sections={SECTIONS} />

        <article className="flex max-w-2xl min-w-0 flex-col gap-24">
          <header className="flex flex-col gap-3">
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Docs
            </h1>
            <p className="text-base text-pretty text-muted-foreground sm:text-lg">
              {INTRO}
            </p>
          </header>

          <Section id="get-started">
            <PromptCard prompt={SETUP_PROMPT} title="Setup prompt" collapsed />
          </Section>

          <Section id="parts">
            <BarParts />
            <ShortcutShowcase />
          </Section>

          <Section id="built-in">
            <BuiltInToolDocs />
          </Section>

          <Section id="your-own">
            <CodeBlock
              code={YOUR_TOOL}
              language="tsx"
              title="feature-flags-tool.tsx"
              collapsed
            />
            <div className="flex flex-col gap-3">
              <h3 className="text-sm font-medium">Or ask your agent</h3>
              <ul className="flex flex-col divide-y rounded-xl border">
                {ASK_FOR.map((prompt) => (
                  <li
                    key={prompt}
                    className="flex items-center justify-between gap-3 py-2 pr-2 pl-4 text-sm"
                  >
                    <span className="text-pretty">{prompt}</span>
                    <CopyButton text={prompt} label="Copy prompt" />
                  </li>
                ))}
              </ul>
            </div>
          </Section>

          <Section id="existing">
            <ItemList
              items={LIBRARY_TOOLS.map((devtool) => ({
                key: devtool.name,
                icon: devtool.icon,
                title: devtool.name,
                description: devtool.description,
                action: (
                  <CopyButton
                    text={libraryToolPrompt(devtool)}
                    label={`Copy prompt to add ${devtool.name}`}
                  />
                ),
              }))}
            />
            <CodeBlock
              code={EXISTING}
              language="tsx"
              title="dev-toolbelt.tsx"
              collapsed
            />
          </Section>
        </article>
      </Container>
      <Footer />
    </>
  )
}
