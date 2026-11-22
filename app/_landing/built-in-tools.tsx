import Image, { type StaticImageData } from "next/image"

import { cn } from "@/lib/utils"

import { BUILT_IN_TOOLS, Container, QuietLink, SectionHeading } from "./site"
import designTokensDark from "./images/design-tokens-dark.png"
import designTokensLight from "./images/design-tokens-light.png"
import performanceDark from "./images/performance-dark.png"
import performanceLight from "./images/performance-light.png"
import screenshotDark from "./images/screenshot-dark.png"
import screenshotLight from "./images/screenshot-light.png"
import viewportDark from "./images/viewport-dark.png"
import viewportLight from "./images/viewport-light.png"

/**
 * The built-in tools on the landing page: each one's window or popover,
 * captured from the demo in light and dark, with its name and what it solves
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

// Captured at 2x, and shown at the tool's own size: never scaled
const DENSITY = 2

/**
 * About the room a card has inside its padding, in px (`h-72`, a grid
 * column): a tool larger than that is cropped, fading out where it's cut
 */
const ROOM = { width: 420, height: 248 }

const FADE_DOWN = "linear-gradient(to bottom, black 75%, transparent)"
const FADE_RIGHT = "linear-gradient(to right, black 80%, transparent)"

/**
 * A tool in a card, at its own size: centred where it fits, from its top
 * left where it doesn't, cropped by the card and fading out where it's cut
 */
function ToolFigure({
  images,
  alt,
}: {
  images: { light: StaticImageData; dark: StaticImageData }
  alt: string
}) {
  const width = images.light.width / DENSITY
  const height = images.light.height / DENSITY
  const fades = [
    height > ROOM.height && FADE_DOWN,
    width > ROOM.width && FADE_RIGHT,
  ].filter(Boolean)
  const mask = fades.length
    ? {
        maskImage: fades.join(", "),
        maskComposite: "intersect",
        WebkitMaskComposite: "source-in",
      }
    : undefined
  return (
    <div className="h-72 overflow-hidden rounded-xl border">
      <div
        className="flex size-full items-center-safe justify-center-safe p-5"
        style={mask}
      >
        {(["light", "dark"] as const).map((mode) => (
          <Image
            key={mode}
            src={images[mode]}
            alt={alt}
            width={width}
            height={height}
            className={cn(
              "max-w-none shrink-0",
              mode === "light" ? "dark:hidden" : "hidden dark:block"
            )}
          />
        ))}
      </div>
    </div>
  )
}

export function BuiltInTools() {
  return (
    <section id="built-in" className="scroll-mt-14 py-16 sm:py-24">
      <Container className="flex flex-col gap-12 sm:gap-16">
        <SectionHeading title="Built in, from the start">
          Four tools for the jobs every app has. Pick the ones you want when you
          set it up.
        </SectionHeading>
        <div className="flex flex-col gap-6">
          <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2">
            {BUILT_IN_TOOLS.map((tool) => {
              const images = IMAGES[tool.name]
              return (
                <article
                  key={tool.name}
                  // Narrower than its figure on phones, which the card crops
                  className="flex min-w-0 flex-col gap-3"
                >
                  {images && (
                    <ToolFigure
                      images={images}
                      alt={`The ${tool.title} tool`}
                    />
                  )}
                  <div className="flex flex-col gap-0.5">
                    <h3 className="flex items-center gap-2 text-sm font-medium [&_svg]:size-4 [&_svg]:text-muted-foreground">
                      {tool.icon}
                      {tool.title}
                    </h3>
                    <p className="text-sm text-pretty text-muted-foreground">
                      {tool.description}
                    </p>
                  </div>
                </article>
              )
            })}
          </div>
          <QuietLink href="/docs#built-in">How each one works</QuietLink>
        </div>
      </Container>
    </section>
  )
}
