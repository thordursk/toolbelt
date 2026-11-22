import { CopyPromptButton } from "../_landing/prompt-card"
import { BUILT_IN_TOOLS, ItemList, REGISTRY_URL } from "../_landing/site"

/**
 * The built-in tools for the docs: what each is for, what's in it, the
 * props it takes beyond every tool's, and a prompt that adds it to a
 * project whose toolbelt doesn't have it yet
 */

type ToolDoc = {
  /** What it does and what it solves, in a line */
  overview: string
  /** What's in it, a short row each */
  parts: { title: string; description: string }[]
  /** The props it takes beyond every tool's */
  props?: string[]
  /** The tool as the bar renders it */
  element: string
  /** What its prompt adds once the tool is in the bar */
  setup?: string
}

const readoutSetup = (id: string, label: string, readout: string) =>
  `For a live value in the bar, add <ToolbeltReadout tool="${id}" label="${label}"><${readout} /></ToolbeltReadout> to the bar's ToolbeltReadouts, before ToolbeltTools, adding ToolbeltReadouts if it has none.`

const TOOL_DOCS: Record<string, ToolDoc> = {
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
    props: ["devices", "breakpoints", "defaultFrame"],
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
    props: ["mode", "onModeChange"],
    element: "<DesignTokensTool />",
    setup:
      "If the project uses next-themes, give it mode={resolvedTheme} onModeChange={setTheme}, so its light and dark switch goes through the theme library.",
  },
}

/**
 * A prompt that adds one tool: the registry and the toolbelt first, where
 * the project has neither, and nothing where it has the tool already
 */
const toolPrompt = (name: string, title: string, doc: ToolDoc) =>
  `Add toolbelt's ${title} tool to this project, unless its toolbelt has it already.

1. It needs shadcn/ui: with no components.json, run \`shadcn@latest init\`. If components.json has no @toolbelt registry, add "registries": { "@toolbelt": "${REGISTRY_URL}" }.
2. With the project's package manager, run shadcn@latest add @toolbelt/${name}. It lands in toolbelt/ in the components folder.
3. If the project has no toolbelt yet, add @toolbelt/toolbelt @toolbelt/toolbelt-settings the same way. Create a client component, DevToolbelt, in that toolbelt/ folder: <Toolbelt><ToolbeltBar><ToolbeltTools><ToolbeltSeparator /><ToolbeltSettings /></ToolbeltTools></ToolbeltBar></Toolbelt>. Render it last in the root layout's <body>, in development only: {process.env.NODE_ENV === "development" && <DevToolbelt />}
4. Render ${doc.element} in the bar's ToolbeltTools, before the separator, taking exports and import paths from the installed files.${doc.setup ? ` ${doc.setup}` : ""}
5. Run the typecheck and lint, then tell me what you changed.`

export function BuiltInToolDocs() {
  return (
    <div className="flex flex-col gap-12">
      {BUILT_IN_TOOLS.map((tool) => {
        const doc = TOOL_DOCS[tool.name]
        if (!doc) return null
        return (
          <section
            key={tool.name}
            id={`built-in-${tool.name}`}
            className="flex scroll-mt-20 flex-col gap-4"
          >
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-4">
                <h3 className="flex items-center gap-2 font-medium [&_svg]:size-4 [&_svg]:text-muted-foreground">
                  {tool.icon}
                  {tool.title}
                </h3>
                <CopyPromptButton
                  text={toolPrompt(tool.name, tool.title, doc)}
                  label="Copy setup prompt"
                  variant="outline"
                  size="sm"
                  aria-label={`Copy setup prompt for ${tool.title}`}
                />
              </div>
              <p className="text-pretty text-muted-foreground">
                {doc.overview}
              </p>
            </div>

            <ItemList
              titleClassName="sm:w-28"
              items={doc.parts.map((part) => ({
                key: part.title,
                title: part.title,
                description: part.description,
              }))}
            />

            {doc.props && (
              <p className="text-sm text-muted-foreground">
                Also takes{" "}
                {doc.props.map((prop, index) => (
                  <span key={prop}>
                    {index > 0 &&
                      (index === doc.props!.length - 1 ? " and " : ", ")}
                    <Code>{prop}</Code>
                  </span>
                ))}
              </p>
            )}
          </section>
        )
      })}

      <p className="text-sm text-pretty text-muted-foreground">
        Every tool takes <Code>id</Code>, <Code>label</Code>, <Code>icon</Code>{" "}
        and <Code>display</Code>: <Code>&quot;window&quot;</Code> or{" "}
        <Code>&quot;popover&quot;</Code>.
      </p>
    </div>
  )
}

function Code({ children }: { children: React.ReactNode }) {
  return (
    <code className="font-mono text-[0.8125rem] text-foreground">
      {children}
    </code>
  )
}
