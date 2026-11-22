import { CodeBlock } from "../_landing/code-block"
import { CopyButton } from "../_landing/copy-button"
import { BUILT_IN_TOOLS, ItemList } from "../_landing/site"
import { TOOL_DOCS, toolPrompt } from "../_landing/tool-docs"

/**
 * The built-in tools for the docs: what they're for and how to use them,
 * rather than what's in each, with a prompt per tool that adds it
 */

const IN_THE_BAR = `<ToolbeltBar>
  <ToolbeltReadouts>
    <ToolbeltReadout tool="performance" label="Performance">
      <PerformanceReadout />
    </ToolbeltReadout>
  </ToolbeltReadouts>
  <ToolbeltTools>
    <PerformanceTool />
    <ViewportTool />
    <ScreenshotTool />
    {/* With next-themes, so its switch goes through it */}
    <DesignTokensTool mode={resolvedTheme} onModeChange={setTheme} />
    <FeatureFlagsTool />
    <ToolbeltSeparator />
    <ToolbeltSettings />
  </ToolbeltTools>
</ToolbeltBar>`

/** The idea, a short paragraph a point */
const IDEAS = [
  {
    title: "Yours to change",
    body: "They're installed into your project like the rest of the toolbelt, a file each in toolbelt/tools/. Change what they show, cut what you don't use, or start your own tool from one.",
  },
  {
    title: "Built like your tools",
    body: "Each is a ToolbeltTool, the same as the ones you write: a button, a window that remembers where it was, and a place in the settings. Their panels are exported too, such as PerformancePanel, to use inside a tool of your own.",
  },
  {
    title: "In your app's style",
    body: "They use your theme's tokens and your icon library, so they look like the rest of your app, light and dark.",
  },
  {
    title: "Better together",
    body: "While the Viewport tool frames the app, Screenshot captures the framed page and the Design tokens inspector picks elements in it.",
  },
]

export function BuiltInToolDocs() {
  return (
    <div className="flex flex-col gap-10">
      {/* The four, each with a prompt that adds it where it's missing */}
      <ItemList
        titleClassName="sm:w-32"
        items={BUILT_IN_TOOLS.map((tool) => {
          const doc = TOOL_DOCS[tool.name]
          return {
            key: tool.name,
            icon: tool.icon,
            title: tool.title,
            description: tool.description,
            action: doc && (
              <CopyButton
                text={toolPrompt(tool.name, tool.title, doc)}
                label={`Copy setup prompt for ${tool.title}`}
              />
            ),
          }
        })}
      />

      <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
        {IDEAS.map((idea) => (
          <div key={idea.title} className="flex flex-col gap-1">
            <h3 className="text-sm font-medium">{idea.title}</h3>
            <p className="text-sm text-pretty text-muted-foreground">
              {idea.body}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <h3 className="text-sm font-medium">Using them</h3>
          <p className="text-sm text-pretty text-muted-foreground">
            Put them in the bar beside your own, in the order you want. A
            readout shows a live value in the bar, and a click on it opens its
            tool. Anyone can hide a tool or a readout from the bar&apos;s
            settings.
          </p>
        </div>
        <CodeBlock
          code={IN_THE_BAR}
          language="tsx"
          title="dev-toolbelt.tsx"
          collapsed
        />
      </div>
    </div>
  )
}
