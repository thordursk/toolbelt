import Image, { type StaticImageData } from "next/image"

import { cn } from "@/lib/utils"

import { BUILT_IN_TOOLS, QuietLink } from "../_landing/site"
import designTokensDark from "./images/design-tokens-dark.png"
import designTokensLight from "./images/design-tokens-light.png"
import performanceDark from "./images/performance-dark.png"
import performanceLight from "./images/performance-light.png"
import screenshotDark from "./images/screenshot-dark.png"
import screenshotLight from "./images/screenshot-light.png"
import viewportDark from "./images/viewport-dark.png"
import viewportLight from "./images/viewport-light.png"

/**
 * The built-in tools for the docs: each one's window or popover, captured
 * from the demo in light and dark, with its name and line from the registry
 */

const IMAGES: Record<
  string,
  { light: StaticImageData; dark: StaticImageData }
> = {
  performance: { light: performanceLight, dark: performanceDark },
  viewport: { light: viewportLight, dark: viewportDark },
  screenshot: { light: screenshotLight, dark: screenshotDark },
  "design-tokens": { light: designTokensLight, dark: designTokensDark },
}

// Captured at 2x; shown at one scale, so every tool's text is the same size
const SCALE = 0.7 / 2

/** The most of a tool a card holds, in px: a taller one shows its top */
const SHOWN_HEIGHT = 200

export function BuiltInToolDetails() {
  return (
    <>
      <div className="grid gap-6 sm:grid-cols-2">
        {BUILT_IN_TOOLS.map((tool) => {
          const images = IMAGES[tool.name]
          return (
            <article key={tool.name} className="flex flex-col gap-3">
              {images && (
                // A card of the tool as it is, or the top of a tall one,
                // fading out inside the card
                <div className="flex h-60 justify-center overflow-hidden rounded-xl border px-4">
                  <div
                    className={cn(
                      "flex",
                      images.light.height * SCALE > SHOWN_HEIGHT
                        ? "max-h-full self-start overflow-hidden [mask-image:linear-gradient(to_bottom,black_75%,transparent)] pt-5"
                        : "self-center"
                    )}
                  >
                    {(["light", "dark"] as const).map((mode) => (
                      <Image
                        key={mode}
                        src={images[mode]}
                        alt={`The ${tool.title} tool`}
                        style={{ width: images[mode].width * SCALE }}
                        className={
                          mode === "light"
                            ? "h-auto max-w-full dark:hidden"
                            : "hidden h-auto max-w-full dark:block"
                        }
                      />
                    ))}
                  </div>
                </div>
              )}
              <div className="flex flex-col gap-0.5">
                <h3 className="flex items-center gap-2 text-sm font-medium [&_svg]:size-4 [&_svg]:text-muted-foreground">
                  {tool.icon}
                  {tool.title}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {tool.description}
                </p>
              </div>
            </article>
          )
        })}
      </div>
      <QuietLink href="/demo">Try them in the demo</QuietLink>
    </>
  )
}
