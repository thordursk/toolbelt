import Image, { type StaticImageData } from "next/image"

import { cn } from "@/lib/utils"

import { ChevronRightIcon } from "lucide-react"

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

import { CopyPromptButton } from "./prompt-card"
import { BUILT_IN_TOOLS, ItemList, QuietLink } from "./site"
import { TOOL_DOCS, toolPrompt } from "./tool-docs"
import designTokensDark from "./images/design-tokens-dark.png"
import designTokensLight from "./images/design-tokens-light.png"
import performanceDark from "./images/performance-dark.png"
import performanceLight from "./images/performance-light.png"
import screenshotDark from "./images/screenshot-dark.png"
import screenshotLight from "./images/screenshot-light.png"
import viewportDark from "./images/viewport-dark.png"
import viewportLight from "./images/viewport-light.png"

const IMAGES: Record<
  string,
  { light: StaticImageData; dark: StaticImageData }
> = {
  performance: { light: performanceLight, dark: performanceDark },
  viewport: { light: viewportLight, dark: viewportDark },
  screenshot: { light: screenshotLight, dark: screenshotDark },
  "design-tokens": { light: designTokensLight, dark: designTokensDark },
}

const DENSITY = 2

const ROOM = { width: 420, height: 280 }
const PHONE_ROOM = { width: 240, height: 280 }

const FADE_DOWN = "linear-gradient(to bottom, black 75%, transparent)"
const FADE_RIGHT = "linear-gradient(to right, black 80%, transparent)"

const fadesFor = (
  size: { width: number; height: number },
  room: { width: number; height: number }
) =>
  [
    size.height > room.height && FADE_DOWN,
    size.width > room.width && FADE_RIGHT,
  ]
    .filter(Boolean)
    .join(", ") || "none"

function ToolFigure({
  images,
  alt,
}: {
  images: { light: StaticImageData; dark: StaticImageData }
  alt: string
}) {
  const width = images.light.width / DENSITY
  const height = images.light.height / DENSITY
  const size = { width, height }
  return (
    <div
      className="h-80 shrink-0 overflow-hidden rounded-xl border bg-background [--dot:color-mix(in_oklch,var(--foreground)_18%,transparent)] dark:[--dot:var(--border)]"
      style={{
        backgroundImage:
          "radial-gradient(circle, var(--dot) 1px, transparent 1.5px)",
        backgroundSize: "20px 20px",
        backgroundPosition: "center",
      }}
    >
      <div
        className="flex size-full items-center-safe justify-center-safe [mask-image:var(--fade)] [mask-composite:intersect] p-5 max-sm:[mask-image:var(--fade-phone)]"
        style={
          {
            "--fade": fadesFor(size, ROOM),
            "--fade-phone": fadesFor(size, PHONE_ROOM),
          } as React.CSSProperties
        }
      >
        {(["light", "dark"] as const).map((mode) => (
          <Image
            key={mode}
            src={images[mode]}
            alt={alt}
            width={width}
            height={height}
            loading="eager"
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

export function BuiltInToolSheet({
  name,
  children,
}: {
  name: string
  children: React.ReactNode
}) {
  const tool = BUILT_IN_TOOLS.find((item) => item.name === name)
  const doc = TOOL_DOCS[name]
  const images = IMAGES[name]
  if (!tool || !doc) return children
  return (
    <Sheet>
      <SheetTrigger
        aria-label={`About the ${tool.title} tool`}
        className="group/row -m-1.5 flex w-[calc(100%+0.75rem)] cursor-pointer items-center gap-3 rounded-lg p-1.5 text-left font-medium transition-colors outline-none hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {children}
        <ChevronRightIcon
          aria-hidden="true"
          className="ml-auto size-4 text-muted-foreground/50 transition-[color,translate] group-hover/row:translate-x-0.5 group-hover/row:text-muted-foreground"
        />
      </SheetTrigger>
      <SheetContent className="gap-0 data-[side=right]:w-[calc(100%-3rem)] data-[side=right]:sm:max-w-lg">
        <SheetHeader className="gap-1.5 p-6 pr-14">
          <SheetTitle className="flex items-center gap-2 [&_svg]:size-4 [&_svg]:text-muted-foreground">
            {tool.icon}
            {tool.title}
          </SheetTitle>
          <SheetDescription className="text-pretty">
            {doc.overview}
          </SheetDescription>
        </SheetHeader>
        <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-6 pb-6">
          {images && (
            <ToolFigure images={images} alt={`The ${tool.title} tool`} />
          )}
          <ItemList
            titleClassName="sm:w-28"
            items={doc.parts.map((part) => ({
              key: part.title,
              title: part.title,
              description: part.description,
            }))}
          />
        </div>
        <SheetFooter className="flex-row items-center justify-between border-t px-6">
          <QuietLink href={`/docs#built-in-${name}`}>Read the docs</QuietLink>
          <CopyPromptButton
            text={toolPrompt(name, tool.title, doc)}
            label="Copy setup prompt"
            variant="outline"
            size="sm"
          />
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
