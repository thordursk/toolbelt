"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

import { Customers } from "./customers"
import { ISSUES, PEOPLE, type Issue } from "./data"
import { useFlag } from "./feature-flags"
import { Issues } from "./issues"
import { Overview } from "./overview"
import { ICONS, Person } from "./parts"

const PAGES = [
  { id: "overview", label: "Overview", icon: ICONS.overview },
  { id: "issues", label: "Issues", icon: ICONS.issues },
  { id: "customers", label: "Customers", icon: ICONS.customers },
] as const

type PageId = (typeof PAGES)[number]["id"]

const subscribe = (onChange: () => void) => {
  window.addEventListener("hashchange", onChange)
  return () => window.removeEventListener("hashchange", onChange)
}

const pageFromHash = (): PageId =>
  PAGES.find((page) => `#${page.id}` === window.location.hash)?.id ?? "overview"

function usePage() {
  return React.useSyncExternalStore(
    subscribe,
    pageFromHash,
    () => "overview" as const
  )
}

const ME = PEOPLE.maya

function Sidebar({ page, open }: { page: PageId; open: number }) {
  return (
    <aside className="sticky top-0 hidden h-svh w-60 shrink-0 flex-col gap-6 border-r bg-sidebar p-3 text-sidebar-foreground md:flex">
      <div className="flex h-8 items-center px-2 text-sm font-semibold">
        Acme
      </div>
      <nav aria-label="Main" className="flex flex-col gap-0.5">
        {PAGES.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            aria-current={item.id === page ? "page" : undefined}
            className="flex h-8 items-center gap-2.5 rounded-md px-2 text-sm text-sidebar-foreground/70 transition-colors outline-none hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-3 focus-visible:ring-sidebar-ring/50 aria-[current=page]:bg-sidebar-accent aria-[current=page]:font-medium aria-[current=page]:text-sidebar-accent-foreground [&>svg]:size-4"
          >
            {item.icon}
            {item.label}
            {item.id === "issues" && (
              <span className="ml-auto text-xs text-muted-foreground tabular-nums">
                {open}
              </span>
            )}
          </a>
        ))}
      </nav>
      <div className="mt-auto flex items-center gap-2.5 rounded-md px-2 py-1.5">
        <Person name={ME.name} />
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-medium">{ME.name}</span>
          <span className="truncate text-xs text-muted-foreground">
            {ME.email}
          </span>
        </div>
      </div>
    </aside>
  )
}

function TopBar({ page }: { page: PageId }) {
  const current = PAGES.find((item) => item.id === page)!
  return (
    <header className="sticky top-0 z-20 flex h-12 shrink-0 items-center gap-2 border-b bg-background/80 px-4 backdrop-blur sm:px-6">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Menu"
              className="-ml-1.5 md:hidden"
            />
          }
        >
          {ICONS.menu}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuGroup>
            {PAGES.map((item) => (
              <DropdownMenuItem
                key={item.id}
                render={<a href={`#${item.id}`} />}
              >
                {item.icon}
                {item.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <span className="text-sm text-muted-foreground">Acme</span>
      <span className="text-sm text-muted-foreground/50">/</span>
      <span className="text-sm font-medium">{current.label}</span>
      <div className="ml-auto flex items-center gap-1">
        <Button variant="ghost" size="icon-sm" aria-label="Search">
          {ICONS.search}
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Notifications"
          className="relative"
        >
          {ICONS.bell}
          <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-foreground" />
        </Button>
      </div>
    </header>
  )
}

export function DemoApp() {
  const page = usePage()
  const compact = useFlag("compact-rows")
  const board = useFlag("issue-board")
  const [issues, setIssues] = React.useState<Issue[]>(ISSUES)
  const open = issues.filter(
    (issue) => issue.status === "todo" || issue.status === "in-progress"
  ).length

  return (
    <div className="flex min-h-svh bg-background text-foreground">
      <Sidebar page={page} open={open} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar page={page} />
        <main
          className={cn(
            "mx-auto w-full flex-1 px-4 py-6 sm:px-6 sm:py-8",
            page === "issues" && board ? "max-w-none" : "max-w-6xl"
          )}
        >
          {page === "overview" && <Overview compact={compact} />}
          {page === "issues" && (
            <Issues
              issues={issues}
              setIssues={setIssues}
              compact={compact}
              board={board}
            />
          )}
          {page === "customers" && <Customers compact={compact} />}
        </main>
      </div>
    </div>
  )
}
