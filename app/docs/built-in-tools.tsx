import { BUILT_IN_TOOLS, QuietLink } from "../_landing/site"

/**
 * The built-in tools for the docs, a few sentences each on what they do. The
 * names and icons come from the registry, as the landing page's do
 */

const DETAILS: Record<string, string> = {
  performance:
    "Shows how the page is running while you use it: the frame rate and a chart of its last minute, blocking time, React commits, Web Vitals, memory and DOM size, with a dot on any value that needs attention. It also lists the slowest interactions, commits and long tasks, and its readout keeps the frame rate in the bar.",
  viewport:
    "Shows your app at any device's size, or one you drag the frame to, in a frame of that width, so media queries and responsive classes behave as they would on that device. It shows the breakpoint you're in, and the other tools, from Screenshot to Design tokens, work on the framed page.",
  screenshot:
    "Copies or downloads a PNG of the screen, the whole page, or an element you pick on it, with the toolbelt left out. While Viewport frames the app, it captures the framed page at the frame's size.",
  "design-tokens":
    "Lists your theme's colour tokens as the current mode resolves them, with the contrast of each foreground pair, and copies any of them in the format you pick. It also shows your radius and type scales, switches between light and dark, and inspects any element on the page for the tokens it uses.",
}

export function BuiltInToolDetails() {
  return (
    <>
      <div className="flex flex-col gap-6">
        {BUILT_IN_TOOLS.map((tool) => (
          <article key={tool.name} className="flex flex-col gap-1.5">
            <h3 className="flex items-center gap-2 text-sm font-medium [&_svg]:size-4 [&_svg]:text-muted-foreground">
              {tool.icon}
              {tool.title}
            </h3>
            <p className="text-sm text-pretty text-muted-foreground">
              {DETAILS[tool.name] ?? tool.description}
            </p>
          </article>
        ))}
      </div>
      <QuietLink href="/demo">Try them in the demo</QuietLink>
    </>
  )
}
