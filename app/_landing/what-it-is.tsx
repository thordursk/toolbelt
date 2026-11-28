import { PlusIcon } from "lucide-react"

import { cn } from "@/lib/utils"

import { BuiltInToolSheet } from "./built-in-tools"
import { CUSTOM_TOOLS, CustomToolSheet } from "./custom-tools"
import { HoverList } from "./hover-list"
import { LIBRARY_TOOLS, LibraryToolSheet } from "./library-tools"
import { BUILT_IN_TOOLS, Container, SectionHeading } from "./site"

const ICON_BOX = cn(
  "flex size-8 shrink-0 items-center justify-center rounded-lg border text-muted-foreground transition-colors duration-200 ease-out [&>svg]:size-4",
  "group-hover/row:border-foreground/15 group-hover/row:bg-background group-hover/row:text-foreground group-hover/row:duration-0 dark:group-hover/row:bg-muted",
  "group-focus-visible/row:border-foreground/15 group-focus-visible/row:bg-background group-focus-visible/row:text-foreground group-focus-visible/row:duration-0 dark:group-focus-visible/row:bg-muted"
)

const JOINED =
  "grid gap-px overflow-hidden rounded-xl border bg-border dark:border-border/60 dark:bg-border/60"

const TOOL_GROUPS: {
  label: string
  tools: {
    name: string
    icon: React.ReactNode
    sheet?: (row: React.ReactNode) => React.ReactNode
  }[]
  more?: string
}[] = [
  {
    label: "Built-in tools",
    tools: BUILT_IN_TOOLS.map((tool) => ({
      name: tool.title,
      icon: tool.icon,
      sheet: (row) => (
        <BuiltInToolSheet name={tool.name}>{row}</BuiltInToolSheet>
      ),
    })),
  },
  {
    label: "Made by you",
    tools: CUSTOM_TOOLS.map((tool) => ({
      name: tool.title,
      icon: tool.icon,
      sheet: (row) => <CustomToolSheet tool={tool}>{row}</CustomToolSheet>,
    })),
    more: "Whatever you need",
  },
  {
    label: "From popular libraries",
    tools: ["TanStack Query", "React Scan", "Agentation"]
      .map((name) => LIBRARY_TOOLS.find((tool) => tool.name === name))
      .filter((tool) => tool !== undefined)
      .map((tool) => ({
        name: tool.name,
        icon: tool.icon,
        sheet: (row) => (
          <LibraryToolSheet name={tool.name}>{row}</LibraryToolSheet>
        ),
      })),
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

        <div className={cn(JOINED, "md:grid-cols-3")}>
          {TOOL_GROUPS.map((group) => (
            <div
              key={group.label}
              className="flex flex-col gap-4 bg-background p-5 sm:p-6"
            >
              <h3 className="text-sm text-muted-foreground">{group.label}</h3>
              <HoverList className="flex flex-col gap-3">
                {group.tools.map((tool) => {
                  const row = (
                    <>
                      <span className={ICON_BOX}>{tool.icon}</span>
                      {tool.name}
                    </>
                  )
                  return (
                    <li
                      key={tool.name}
                      className="flex items-center gap-3 font-medium"
                    >
                      {tool.sheet ? tool.sheet(row) : row}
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
              </HoverList>
            </div>
          ))}
        </div>
      </Container>
    </section>
  )
}
