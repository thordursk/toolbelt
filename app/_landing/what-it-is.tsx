import { DatabaseIcon, FlagIcon, PlusIcon, UserRoundIcon } from "lucide-react"

import { cn } from "@/lib/utils"

import { BuiltInToolSheet } from "./built-in-tools"
import { AgentationLogo, ReactQueryLogo, ReactScanLogo } from "./logos"
import { BUILT_IN_TOOLS, Container, SectionHeading } from "./site"

/**
 * A card's fill: the card colour, and in dark mode halfway down to the page,
 * so the cards sit lower and quieter
 */
const FILL =
  "bg-card dark:bg-[color-mix(in_oklch,var(--card),var(--background)_55%)]"

/** A card on its own: the fill in a hairline frame */
const CARD = cn("rounded-xl border", FILL)

/**
 * Cells joined into one: a single frame, its cells parted by hairlines. The
 * frame's colour shows through the 1px gaps between the cells' fills. Softer
 * in dark mode, where the border colour reads loud across a frame this big
 */
const JOINED =
  "grid gap-px overflow-hidden rounded-xl border bg-border dark:border-border/60 dark:bg-border/60"

/** How a card's picture fades into the card: at its foot, on one side, or not */
const FADES = {
  none: "none",
  bottom: "linear-gradient(to bottom, black 70%, transparent)",
  right:
    "linear-gradient(to right, black 55%, transparent 92%), linear-gradient(to bottom, black 88%, transparent)",
  left: "linear-gradient(to left, black 55%, transparent 92%), linear-gradient(to bottom, black 88%, transparent)",
}

/**
 * A bento card: a close-up picture that runs off the card and fades into
 * it, then its title run into the line after it, the title in the text
 * colour and the rest muted. Without a title the picture fills the card
 */
export function BentoCard({
  title,
  children,
  visual,
  fade = "bottom",
  framed = true,
  className,
}: {
  title?: string
  children?: React.ReactNode
  visual: React.ReactNode
  fade?: keyof typeof FADES
  /** Its own frame; off for a cell in cards joined into one */
  framed?: boolean
  className?: string
}) {
  return (
    <div
      className={cn(
        "relative isolate flex flex-col overflow-hidden",
        framed ? CARD : FILL,
        className
      )}
    >
      <div className={cn("relative", !title ? "flex-1" : "h-80 sm:h-[22rem]")}>
        <div
          className="absolute inset-0"
          style={{
            maskImage: FADES[fade],
            WebkitMaskImage: FADES[fade],
            maskComposite: "intersect",
            WebkitMaskComposite: "source-in",
          }}
        >
          {visual}
        </div>
      </div>
      {title && (
        <div className="px-6 pb-6 text-[0.9375rem] leading-relaxed text-pretty sm:px-8 sm:pb-8">
          <h3 className="inline font-medium">{title}.</h3>{" "}
          <p className="inline text-muted-foreground">{children}</p>
        </div>
      )}
    </div>
  )
}

/**
 * The three kinds of tool a bar holds, each a short list of names and marks:
 * the built-in ones, the ones made for one app, and the devtools a project
 * already has
 */
const TOOL_GROUPS: {
  label: string
  /** `sheet` names a built-in tool, whose row opens a sheet about it */
  tools: { name: string; icon: React.ReactNode; sheet?: string }[]
  /** A last row, for a list that's only a sample */
  more?: string
}[] = [
  {
    label: "Built-in tools",
    tools: BUILT_IN_TOOLS.map((tool) => ({
      name: tool.title,
      icon: tool.icon,
      sheet: tool.name,
    })),
  },
  {
    label: "Made by you",
    tools: [
      { name: "Feature flags", icon: <FlagIcon /> },
      { name: "Role switcher", icon: <UserRoundIcon /> },
      { name: "Mock data", icon: <DatabaseIcon /> },
    ],
    more: "Whatever you need",
  },
  {
    label: "From popular libraries",
    tools: [
      { name: "TanStack Query", icon: <ReactQueryLogo /> },
      { name: "React Scan", icon: <ReactScanLogo /> },
      { name: "Agentation", icon: <AgentationLogo /> },
    ],
    // The list is a sample: any devtool that renders a panel fits
    more: "Any other",
  },
]

export function WhatItIs() {
  return (
    <section id="what" className="scroll-mt-14 py-16 sm:py-24">
      <Container className="flex flex-col gap-12 sm:gap-16">
        <SectionHeading title="Any tool you need">
          Import any devtool, use the built-in ones, or build your own.
        </SectionHeading>

        {/* One frame, a column per kind of tool, parted by hairlines */}
        <div className={cn(JOINED, "md:grid-cols-3")}>
          {TOOL_GROUPS.map((group) => (
            <div
              key={group.label}
              className="flex flex-col gap-4 bg-background p-5 sm:p-6"
            >
              <h3 className="text-sm text-muted-foreground">{group.label}</h3>
              <ul className="flex flex-col gap-3">
                {group.tools.map((tool) => {
                  const row = (
                    <>
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border text-muted-foreground [&>svg]:size-4">
                        {tool.icon}
                      </span>
                      {tool.name}
                    </>
                  )
                  return (
                    <li
                      key={tool.name}
                      className="flex items-center gap-3 font-medium"
                    >
                      {tool.sheet ? (
                        <BuiltInToolSheet name={tool.sheet}>
                          {row}
                        </BuiltInToolSheet>
                      ) : (
                        row
                      )}
                    </li>
                  )
                })}
                {group.more && (
                  <li className="flex items-center gap-3 text-muted-foreground">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-dashed [&>svg]:size-4">
                      <PlusIcon />
                    </span>
                    {group.more}
                  </li>
                )}
              </ul>
            </div>
          ))}
        </div>
      </Container>
    </section>
  )
}
