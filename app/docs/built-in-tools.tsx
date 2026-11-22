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

/** The idea, a line a point */
const IDEAS = [
  {
    title: "Yours to change",
    body: "A file each in toolbelt/tools/, to edit or copy.",
  },
  {
    title: "Built like yours",
    body: "Each is a ToolbeltTool, with its panel exported.",
  },
  {
    title: "In your style",
    body: "Your theme's tokens and your icon library.",
  },
  {
    title: "Better together",
    body: "Screenshot and the inspector work in Viewport's frame.",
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
        <h3 className="text-sm font-medium">
          Put them in the bar beside your own
        </h3>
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
