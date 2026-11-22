import { DatabaseIcon, FlagIcon, PlusIcon, UserRoundIcon } from "lucide-react"

import { cn } from "@/lib/utils"

import { BuiltInToolSheet } from "./built-in-tools"
import { AgentationLogo, ReactQueryLogo, ReactScanLogo } from "./logos"
import { BUILT_IN_TOOLS, Container, SectionHeading } from "./site"

const JOINED =
  "grid gap-px overflow-hidden rounded-xl border bg-border dark:border-border/60 dark:bg-border/60"

const TOOL_GROUPS: {
  label: string
  tools: { name: string; icon: React.ReactNode; sheet?: string }[]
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
