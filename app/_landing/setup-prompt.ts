import registry from "@/registry.json"

const REGISTRY_URL = `${registry.homepage}/r/{name}.json`

/**
 * The prompt that sets toolbelt up: paste it into a coding agent in your
 * project. It looks for the devtools the project already has, asks which
 * built-in tools to install and which of those devtools to move into the
 * bar, does that, and suggests tools only this app needs
 */
export const SETUP_PROMPT = `Set up toolbelt in this project: a developer toolbar, installed from a shadcn registry, that gathers every devtool into one bar.

1. This needs shadcn/ui. If there's no components.json, run \`shadcn@latest init\` first.

2. Look through the project for devtools it already renders: TanStack Query or Router devtools, React Scan, Redux DevTools, a framework's own dev overlay, and the like. Note where each is rendered.

3. Before installing anything, ask me three things in one message, and wait for my answers:
   - Which built-in tools to include, all four unless I say otherwise:
     Performance: frame rate, React commits and Web Vitals, live
     Viewport: the app at any device size, with real media queries
     Screenshot: a PNG of the screen or the full page
     Design tokens: every colour token, copied in any format
   - Which of the devtools you found to move into the bar, listing each with where it's rendered. If you found none, say so.
   - Whether the toolbelt should take the app's theme (its colours, radius and fonts), or keep its own: shadcn's default theme, light and dark, whatever the app looks like. The app's, unless I say otherwise.

4. Add the registry to components.json:
   "registries": { "@toolbelt": "${REGISTRY_URL}" }

5. Install the bar, its settings and the built-in tools I picked, with the project's package manager. The bar and settings are @toolbelt/toolbelt and @toolbelt/toolbelt-settings; the tools are @toolbelt/performance, @toolbelt/viewport, @toolbelt/screenshot and @toolbelt/design-tokens. With all four:
   shadcn@latest add @toolbelt/toolbelt @toolbelt/toolbelt-settings @toolbelt/performance @toolbelt/viewport @toolbelt/screenshot @toolbelt/design-tokens
   If I want the toolbelt in its own theme, add @toolbelt/toolbelt-theme too. It adds shadcn's default tokens to the project's CSS, scoped to the toolbelt's UI, so the app's own styles are untouched.

6. Create a client component, DevToolbelt, next to the installed toolbelt.tsx. Read the installed files for their exports and import paths, and compose it as below, leaving out the tools I didn't pick and their readouts:
   <Toolbelt>
     <ToolbeltBar>
       <ToolbeltReadouts>
         <ToolbeltReadout tool="performance" label="Performance"><PerformanceReadout /></ToolbeltReadout>
         <ToolbeltReadout tool="viewport" label="Viewport"><ViewportReadout /></ToolbeltReadout>
       </ToolbeltReadouts>
       <ToolbeltTools>
         <PerformanceTool />
         <ViewportTool />
         <ScreenshotTool />
         <DesignTokensTool />
         <ToolbeltSeparator />
         <ToolbeltSettings />
       </ToolbeltTools>
     </ToolbeltBar>
   </Toolbelt>
   If the app uses next-themes, pass mode={resolvedTheme} and onModeChange={setTheme} to DesignTokensTool.

7. Render it in development only, last in <body> of the root layout:
   {process.env.NODE_ENV === "development" && <DevToolbelt />}

8. Move the devtools I picked into the bar. For each, render its embeddable panel inside a tool, and drop its floating button where it was rendered:
   <ToolbeltTool id="query" label="Query" icon={<DatabaseIcon />}>
     <ReactQueryDevtoolsPanel />
   </ToolbeltTool>
   Leave the ones I didn't pick as they are.

9. Look through the app for things a developer would want to flip while working on it: feature flags, the signed-in user or their role, mock or seed data, the API it talks to, locale. Suggest a few as tools, with a line on what each would do. Don't build them until I pick.

10. Run the typecheck and lint, then tell me what you installed, what you moved into the bar, and the tools you suggest.

About tools, for when you build one: a tool is <ToolbeltTool id label icon>{content}</ToolbeltTool>. It gets a button, a draggable window that remembers where it was (display="popover" for quick ones), a place in the settings, and the More menu when the bar is full. width and height size it; active puts a dot on its button while it changes the page. Keep state that should survive a reload in usePersistedState(key, fallback). A ToolbeltReadout puts a live value in the bar, and clicking it opens its tool. Panels use text-xs and shadcn components, so they match the built-in tools: icons from the project's icon library (iconLibrary in components.json), and colours, corners and fonts from its theme tokens, never fixed values.`

/** The prompt's first line, to show where there's room for only one */
export const SETUP_PROMPT_TITLE = SETUP_PROMPT.split("\n")[0].split(":")[0]
