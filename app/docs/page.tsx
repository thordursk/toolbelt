import type { Metadata } from "next"
import { BarParts } from "../_landing/bar-parts"
import { CodeBlock } from "../_landing/code-block"
import { CopyButton } from "../_landing/copy-button"
import { Footer } from "../_landing/footer"
import {
  AgentationLogo,
  MockServiceWorkerLogo,
  ReactQueryLogo,
  ReactScanLogo,
  TanStackLogo,
} from "../_landing/logos"
import { SiteHeader } from "../_landing/hero"
import { BuiltInToolDocs } from "./built-in-tools"
import { DocsNav } from "./docs-nav"
import { PromptCard } from "../_landing/prompt-card"
import { ShortcutShowcase } from "../_landing/shortcut-showcase"
import { SETUP_PROMPT } from "../_landing/setup-prompt"
import { Container, ItemList, PageSection } from "../_landing/site"

export const metadata: Metadata = {
  title: "Docs · toolbelt",
  description:
    "How toolbelt works: one bar for every devtool, the built-in tools, your own, and the ones you already use.",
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

/**
 * Popular devtools, each with a prompt that brings it into the bar: installed
 * first if the project doesn't have it, moved off the page if it does
 */
const DEVTOOLS = [
  {
    name: "TanStack Query",
    pkg: "@tanstack/react-query-devtools",
    icon: <ReactQueryLogo />,
    description: "Queries, their cache and their state",
    how: `Render <ReactQueryDevtoolsPanel /> in a ToolbeltTool (id "query", label "Query"). It needs the app's QueryClient: render the toolbelt inside the QueryClientProvider, or pass the client to the panel.`,
  },
  {
    name: "TanStack Router",
    pkg: "@tanstack/react-router-devtools",
    icon: <TanStackLogo />,
    description: "Routes, matches and loader data",
    how: `Render <TanStackRouterDevtoolsPanel /> in a ToolbeltTool (id "router", label "Router"), passing the app's router if the toolbelt renders outside the RouterProvider.`,
  },
  {
    name: "React Scan",
    pkg: "react-scan",
    icon: <ReactScanLogo />,
    description: "Outlines the components that re-render",
    how: `Add a ToolbeltAction (label "Scan") that turns it on and off with setOptions({ enabled }), and start it with showToolbar: false so its own toolbar stays hidden.`,
  },
  {
    name: "Agentation",
    pkg: "agentation",
    icon: <AgentationLogo />,
    description: "Notes on the page for your agent",
    how: `Render <Agentation /> in a ToolbeltTool (id "annotate", label "Annotate").`,
  },
  {
    name: "Mock Service Worker",
    pkg: "msw",
    icon: <MockServiceWorkerLogo />,
    description: "Mocked API responses, switched on and off",
    how: `Add a ToolbeltTool (id "mocks", label "Mocks") that starts and stops the worker, and lists its handlers, each with a switch.`,
  },
]

const devtoolPrompt = (devtool: (typeof DEVTOOLS)[number]) =>
  `Add ${devtool.name} to the toolbelt in this project. If ${devtool.pkg} isn't installed, install it with the project's package manager. ${devtool.how} If it's already rendered somewhere, take it out of there, floating button and all, so it only opens from the bar. Development only, like the rest of the toolbelt.`

const INTRO =
  "toolbelt is a developer toolbar you own: one bar for every devtool, installed into your project with shadcn, so you and your agent can read it and change it."

const LEDES: Record<string, string> = {
  "get-started":
    "Paste this into your coding agent. It asks which tools you want, sets up the bar, and suggests tools for your app. Then press ⌘. to hide and show it.",
  parts:
    "A grip to move the bar to any edge of the page, live readouts, a button per tool, and settings at the end.",
  "built-in":
    "Tools for the jobs every app has, so you don't build them yourself. Pick the ones you want when you set up; copy a tool's prompt to add one later.",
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
              items={DEVTOOLS.map((devtool) => ({
                key: devtool.name,
                icon: devtool.icon,
                title: devtool.name,
                description: devtool.description,
                action: (
                  <CopyButton
                    text={devtoolPrompt(devtool)}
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
