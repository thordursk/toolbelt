import registry from "@/registry.json"

const REGISTRY_URL = `${registry.homepage}/r/{name}.json`

/**
 * The prompt that sets toolbelt up: paste it into a coding agent in your
 * project. It looks for the devtools the project already has, asks which
 * built-in tools to install, which of those devtools to move into the bar
 * and which theme the toolbelt takes, does that, and suggests tools only
 * this app needs. Kept short: every word is the agent's tokens
 */
export const SETUP_PROMPT = `Set up toolbelt in this project: a dev toolbar from a shadcn registry that gathers every devtool into one bar.

1. It needs shadcn/ui: with no components.json, run \`shadcn@latest init\`.
2. Find the devtools the project already renders (TanStack Query or Router devtools, React Scan, Redux DevTools, a framework's dev overlay…) and where.
3. Before installing, ask me in one message, then wait:
   - Built-in tools, all four by default: Performance (frame rate, React commits, Web Vitals), Viewport (any device size, real media queries), Screenshot (PNG of the screen or page), Design tokens (colour tokens, copied in any format)
   - Which devtools you found to move into the bar, each with where it's rendered, or that you found none
   - Theme: the app's (default), or the toolbelt's own (shadcn's default, light and dark)
4. Add to components.json: "registries": { "@toolbelt": "${REGISTRY_URL}" }
5. With the project's package manager, run shadcn@latest add @toolbelt/toolbelt @toolbelt/toolbelt-settings and the tools I picked: @toolbelt/performance @toolbelt/viewport @toolbelt/screenshot @toolbelt/design-tokens. For its own theme, add @toolbelt/toolbelt-theme too. It all lands in toolbelt/ in the components folder, with its own components in toolbelt/ui/; the project's components/ui is left as it is.
6. Create a client component, DevToolbelt, in that toolbelt/ folder, taking exports and import paths from the installed files. Leave out the tools I didn't pick and their readouts:
<Toolbelt><ToolbeltBar>
  <ToolbeltReadouts>
    <ToolbeltReadout tool="performance" label="Performance"><PerformanceReadout /></ToolbeltReadout>
    <ToolbeltReadout tool="viewport" label="Viewport"><ViewportReadout /></ToolbeltReadout>
  </ToolbeltReadouts>
  <ToolbeltTools>
    <PerformanceTool /><ViewportTool /><ScreenshotTool /><DesignTokensTool />
    <ToolbeltSeparator /><ToolbeltSettings />
  </ToolbeltTools>
</ToolbeltBar></Toolbelt>
   With next-themes, give DesignTokensTool mode={resolvedTheme} onModeChange={setTheme}.
7. Render it last in the root layout's <body>, in development only: {process.env.NODE_ENV === "development" && <DevToolbelt />}
8. For each devtool I picked, render its embeddable panel in a tool in toolbelt/tools/ and remove its floating version, e.g. <ToolbeltTool id="query" label="Query" icon={<DatabaseIcon />}><ReactQueryDevtoolsPanel /></ToolbeltTool>. Leave the others.
9. Suggest a few tools for this app, a line each: feature flags, the user or their role, mock data, the API it talks to, locale… Build none until I pick.
10. Run the typecheck and lint, then tell me what you installed, moved and suggest.

Building a tool, in toolbelt/tools/: <ToolbeltTool id label icon>{content}</ToolbeltTool> gets a button, a window that remembers where it was (display="popover" for quick ones), a place in the settings and the More menu when the bar is full. width and height size it; active dots its button while it changes the page. usePersistedState(key, fallback) keeps state across reloads. A ToolbeltReadout shows a live value in the bar and opens its tool. The panel's content can be anything: the project's own components, or the toolbelt's in toolbelt/ui/ with text-xs to match the built-in tools. Use the project's icon library (iconLibrary in components.json) and theme tokens, never fixed colours, radii or fonts.`

/** The prompt's first line, to show where there's room for only one */
export const SETUP_PROMPT_TITLE = SETUP_PROMPT.split("\n")[0].split(":")[0]
