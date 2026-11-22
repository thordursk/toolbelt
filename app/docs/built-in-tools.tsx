import { CopyPromptButton } from "../_landing/prompt-card"
import { BUILT_IN_TOOLS, ItemList } from "../_landing/site"
import { TOOL_DOCS, toolPrompt } from "../_landing/tool-docs"

/** The built-in tools for the docs, each with a prompt that adds it */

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
                  variant="ghost"
                  size="sm"
                  // Quiet beside the heading, its text lined up with the rows' end
                  className="-mr-2.5 text-muted-foreground"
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
