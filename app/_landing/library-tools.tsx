import {
  AgentationLogo,
  MockServiceWorkerLogo,
  ReactQueryLogo,
  ReactScanLogo,
  TanStackLogo,
} from "./logos"
import { PromptSheet } from "./prompt-sheet"
import { NEEDS_SHADCN, NEEDS_TOOLBELT } from "./tool-docs"

type LibraryTool = {
  name: string
  pkg: string
  icon: React.ReactNode
  description: string
  overview: string
  parts: { title: string; description: string }[]
  how: string
}

export const LIBRARY_TOOLS: LibraryTool[] = [
  {
    name: "TanStack Query",
    pkg: "@tanstack/react-query-devtools",
    icon: <ReactQueryLogo />,
    description: "Queries, their cache and their state",
    overview:
      "Every query and mutation, what's cached and why it refetched, in a window instead of a floating panel.",
    parts: [
      { title: "Queries", description: "Fresh, stale, fetching or idle" },
      { title: "Cache", description: "The data each query holds" },
      { title: "Actions", description: "Refetch, invalidate or reset one" },
    ],
    how: `Render <ReactQueryDevtoolsPanel /> in a ToolbeltTool (id "query", label "Query"). It needs the app's QueryClient: render the toolbelt inside the QueryClientProvider, or pass the client to the panel.`,
  },
  {
    name: "TanStack Router",
    pkg: "@tanstack/react-router-devtools",
    icon: <TanStackLogo />,
    description: "Routes, matches and loader data",
    overview:
      "The route tree, what matched and what each loader returned, opened from the bar.",
    parts: [
      { title: "Routes", description: "The whole tree, matches marked" },
      { title: "Loaders", description: "What each one returned" },
      { title: "Search", description: "The parsed search params" },
    ],
    how: `Render <TanStackRouterDevtoolsPanel /> in a ToolbeltTool (id "router", label "Router"), passing the app's router if the toolbelt renders outside the RouterProvider.`,
  },
  {
    name: "React Scan",
    pkg: "react-scan",
    icon: <ReactScanLogo />,
    description: "Outlines the components that re-render",
    overview:
      "See which components re-render as you use the app, switched on and off from the bar.",
    parts: [
      { title: "Outlines", description: "Around every component that renders" },
      { title: "Counts", description: "How many times, and how slow" },
      { title: "Switch", description: "On and off from the bar" },
    ],
    how: `Add a ToolbeltAction (label "Scan") that turns it on and off with setOptions({ enabled }), and start it with showToolbar: false so its own toolbar stays hidden.`,
  },
  {
    name: "Agentation",
    pkg: "agentation",
    icon: <AgentationLogo />,
    description: "Notes on the page for your agent",
    overview:
      "Click anything on the page and leave a note on it, then hand the notes to your agent.",
    parts: [
      { title: "Pick", description: "Any element on the page" },
      { title: "Note", description: "What you want changed" },
      { title: "Copy", description: "Notes with selectors, for your agent" },
    ],
    how: `Render <Agentation /> in a ToolbeltTool (id "annotate", label "Annotate").`,
  },
  {
    name: "Mock Service Worker",
    pkg: "msw",
    icon: <MockServiceWorkerLogo />,
    description: "Mocked API responses, switched on and off",
    overview:
      "Start and stop the mock API, and pick which handlers answer, from the bar.",
    parts: [
      { title: "Worker", description: "Started and stopped" },
      { title: "Handlers", description: "Each one with a switch" },
      { title: "Requests", description: "Answered by the mocks you pick" },
    ],
    how: `Add a ToolbeltTool (id "mocks", label "Mocks") that starts and stops the worker, and lists its handlers, each with a switch.`,
  },
]

export const libraryToolPrompt = (tool: LibraryTool) =>
  `Add ${tool.name} to the toolbelt in this project.

1. ${NEEDS_SHADCN}
2. ${NEEDS_TOOLBELT}
3. If ${tool.pkg} isn't installed, install it with the project's package manager.
4. ${tool.how} Put it in toolbelt/tools/ and render it in the bar's ToolbeltTools, before the separator.
5. If it's already rendered somewhere, take it out of there, floating button and all, so it only opens from the bar. Development only, like the rest of the toolbelt.
6. Run the typecheck and lint, then tell me what you changed.`

export function LibraryToolSheet({
  name,
  children,
}: {
  name: string
  children: React.ReactNode
}) {
  const tool = LIBRARY_TOOLS.find((item) => item.name === name)
  if (!tool) return children
  return (
    <PromptSheet
      label={`Add ${tool.name} to the toolbelt`}
      title={tool.name}
      icon={tool.icon}
      overview={tool.overview}
      parts={tool.parts}
      prompt={libraryToolPrompt(tool)}
      promptTitle="Ask your agent to set it up"
      docsHref="/docs#existing"
    >
      {children}
    </PromptSheet>
  )
}
