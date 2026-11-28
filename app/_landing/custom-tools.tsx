import { DatabaseIcon, FlagIcon, UserRoundIcon } from "lucide-react"

import { PromptSheet } from "./prompt-sheet"
import { BUILDING_A_TOOL } from "./setup-prompt"
import { NEEDS_SHADCN, NEEDS_TOOLBELT } from "./tool-docs"

type CustomTool = {
  name: string
  title: string
  icon: React.ReactNode
  overview: string
  parts: { title: string; description: string }[]
  ask: string
}

export const CUSTOM_TOOLS: CustomTool[] = [
  {
    name: "feature-flags",
    title: "Feature flags",
    icon: <FlagIcon />,
    overview:
      "Turn any flag on or off in your own browser, without touching the flag service or anyone else's.",
    parts: [
      { title: "Overrides", description: "A switch for every flag" },
      { title: "Readout", description: "How many you've overridden" },
      { title: "Reset", description: "Back to the real values" },
    ],
    ask: "Add a toolbelt tool that overrides this app's feature flags. Find where the flags are defined and read: a flag service (LaunchDarkly, Statsig, PostHog, Vercel Flags…), environment variables or a config object. List every flag with a switch that overrides it in this browser only, kept across reloads, and a reset. Make the app's flag lookup read the override first, in development only. Add a readout of how many flags are overridden, and mark the tool active while any are.",
  },
  {
    name: "role-switcher",
    title: "Role switcher",
    icon: <UserRoundIcon />,
    overview:
      "See the app as an admin, a member or a guest, without signing out and back in.",
    parts: [
      { title: "Roles", description: "Every role the app knows" },
      { title: "Test users", description: "The seeded accounts, if any" },
      { title: "Readout", description: "Who you are right now" },
    ],
    ask: "Add a toolbelt tool that switches who I'm signed in as. Find how the app knows the current user and their role or permissions: the auth library, the session, a user context. List the roles, and the seeded test users if there are any, and let me switch between them without signing out, kept across reloads. Do it where the app reads the user, in development only, so it can never reach production. Add a readout of the current role.",
  },
  {
    name: "mock-data",
    title: "Mock data",
    icon: <DatabaseIcon />,
    overview:
      "Check the empty, loading, error and crowded states without changing the database.",
    parts: [
      { title: "States", description: "Real, empty, loading, error or lots" },
      { title: "Per area", description: "Mock one screen, keep the rest" },
      { title: "Latency", description: "Slow every request down" },
    ],
    ask: "Add a toolbelt tool that swaps this app's data for mock states. Find how the app fetches data: fetch, TanStack Query, SWR, tRPC, server actions or a generated client. For each main area, let me pick real, empty, loading, error or lots of items, and add latency to every request, kept across reloads. Use MSW if the project has it, otherwise mock at the data layer, in development only. Mark the tool active while anything is mocked.",
  },
]

export const customToolPrompt = (tool: CustomTool) =>
  `${tool.ask}

1. ${NEEDS_SHADCN}
2. ${NEEDS_TOOLBELT}
3. Build the tool in toolbelt/tools/ and render it in the bar's ToolbeltTools, before the separator.
4. Run the typecheck and lint, then tell me what you changed.

${BUILDING_A_TOOL}`

export function CustomToolSheet({
  tool,
  children,
}: {
  tool: CustomTool
  children: React.ReactNode
}) {
  return (
    <PromptSheet
      label={`Make a ${tool.title} tool`}
      title={tool.title}
      icon={tool.icon}
      overview={tool.overview}
      parts={tool.parts}
      prompt={customToolPrompt(tool)}
      promptTitle="Ask your agent to make it"
      docsHref="/docs#your-own"
    >
      {children}
    </PromptSheet>
  )
}
