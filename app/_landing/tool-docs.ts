import { REGISTRY_URL } from "./site"

type ToolDoc = {
  overview: string
  parts: { title: string; description: string }[]
  element: string
  setup?: string
}

const readoutSetup = (id: string, label: string, readout: string) =>
  `For a live value in the bar, add <ToolbeltReadout tool="${id}" label="${label}"><${readout} /></ToolbeltReadout> to the bar's ToolbeltReadouts, before ToolbeltTools, adding ToolbeltReadouts if it has none.`

export const TOOL_DOCS: Record<string, ToolDoc> = {
  performance: {
    overview:
      "Catch jank, slow renders and layout shifts while you build, not after you ship.",
    parts: [
      {
        title: "Frame rate",
        description: "Live, with a chart of the last minute",
      },
      { title: "Main thread", description: "Blocking time and React commits" },
      { title: "Web Vitals", description: "INP, LCP and CLS, rated" },
      {
        title: "Slow events",
        description: "The slowest interactions and tasks",
      },
    ],
    element: "<PerformanceTool />",
    setup: readoutSetup("performance", "Performance", "PerformanceReadout"),
  },
  viewport: {
    overview:
      "See your app at any screen size, with real media queries, without resizing the window.",
    parts: [
      { title: "Devices", description: "Phones, tablets and desktops" },
      { title: "Any size", description: "Type it, or drag the frame's grips" },
      { title: "Breakpoints", description: "Which one the width reaches" },
    ],
    element: "<ViewportTool />",
    setup: readoutSetup("viewport", "Viewport", "ViewportReadout"),
  },
  screenshot: {
    overview:
      "A PNG of the page without the toolbelt on it, for a pull request, issue or review.",
    parts: [
      { title: "Screen", description: "What's scrolled into view" },
      { title: "Full page", description: "Top to bottom" },
      { title: "Element", description: "Any one, picked on the page" },
    ],
    element: "<ScreenshotTool />",
  },
  "design-tokens": {
    overview:
      "Keep the UI on your design system by seeing which tokens it really uses.",
    parts: [
      {
        title: "Tokens",
        description: "Colours, radius and type, copied in any format",
      },
      {
        title: "Inspect",
        description: "Hover an element for the tokens it uses",
      },
      { title: "Mode", description: "Switch light and dark" },
    ],
    element: "<DesignTokensTool />",
    setup:
      "If the project uses next-themes, give it mode={resolvedTheme} onModeChange={setTheme}, so its light and dark switch goes through the theme library.",
  },
}

export const NEEDS_SHADCN = `It needs shadcn/ui: with no components.json, run \`shadcn@latest init\`. If components.json has no @toolbelt registry, add "registries": { "@toolbelt": "${REGISTRY_URL}" }.`

export const NEEDS_TOOLBELT = `If the project has no toolbelt yet, run shadcn@latest add @toolbelt/toolbelt @toolbelt/toolbelt-settings with the project's package manager. Create a client component, DevToolbelt, in the toolbelt/ folder that lands in the components folder: <Toolbelt><ToolbeltBar><ToolbeltTools><ToolbeltSeparator /><ToolbeltSettings /></ToolbeltTools></ToolbeltBar></Toolbelt>. Render it last in the root layout's <body>, in development only: {process.env.NODE_ENV === "development" && <DevToolbelt />}`

export const toolPrompt = (name: string, title: string, doc: ToolDoc) =>
  `Add toolbelt's ${title} tool to this project, unless its toolbelt has it already.

1. ${NEEDS_SHADCN}
2. With the project's package manager, run shadcn@latest add @toolbelt/${name}. It lands in toolbelt/ in the components folder.
3. ${NEEDS_TOOLBELT}
4. Render ${doc.element} in the bar's ToolbeltTools, before the separator, taking exports and import paths from the installed files.${doc.setup ? ` ${doc.setup}` : ""}
5. Run the typecheck and lint, then tell me what you changed.`
