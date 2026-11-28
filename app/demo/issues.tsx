"use client"

import * as React from "react"
import { IconPlaceholder } from "@/components/icon-placeholder"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import {
  PEOPLE,
  PRIORITIES,
  STATUSES,
  type Issue,
  type IssueStatus,
  type Priority,
} from "./data"
import { ICONS, PageTitle, Person, Segmented } from "./parts"

const CYCLE: IssueStatus[] = ["backlog", "todo", "in-progress", "done"]

const nextStatus = (status: IssueStatus) =>
  CYCLE[(CYCLE.indexOf(status) + 1) % CYCLE.length]

const statusLabel = (status: IssueStatus) =>
  STATUSES.find((item) => item.id === status)!.label

const priorityLabel = (priority: Priority) =>
  PRIORITIES.find((item) => item.id === priority)!.label

function StatusIcon({ status }: { status: IssueStatus }) {
  return (
    <svg
      viewBox="0 0 14 14"
      aria-hidden="true"
      className={cn(
        "size-3.5 shrink-0",
        status === "backlog" || status === "todo"
          ? "text-muted-foreground"
          : "text-foreground"
      )}
    >
      {status === "done" ? (
        <>
          <circle cx="7" cy="7" r="7" fill="currentColor" />
          <path
            d="M4.2 7.2 6.1 9l3.7-4"
            fill="none"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="stroke-background"
          />
        </>
      ) : (
        <>
          <circle
            cx="7"
            cy="7"
            r="6"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeDasharray={status === "backlog" ? "1.4 1.75" : undefined}
          />
          {status === "in-progress" && (
            <path d="M7 3.5a3.5 3.5 0 0 1 0 7Z" fill="currentColor" />
          )}
        </>
      )}
    </svg>
  )
}

function PriorityIcon({ priority }: { priority: Priority }) {
  const level = { none: 0, low: 1, medium: 2, high: 3, urgent: 4 }[priority]
  return (
    <span
      role="img"
      aria-label={`Priority: ${priorityLabel(priority)}`}
      className="flex size-4 shrink-0 items-center justify-center text-muted-foreground"
    >
      <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5">
        {level === 4 ? (
          <>
            <rect
              x="1"
              y="1"
              width="14"
              height="14"
              rx="3"
              className="fill-foreground"
            />
            <path
              d="M8 4.5v4.5M8 11.5v.01"
              strokeWidth="1.75"
              strokeLinecap="round"
              className="stroke-background"
            />
          </>
        ) : level === 0 ? (
          [2, 6.5, 11].map((x) => (
            <rect
              key={x}
              x={x}
              y="7.25"
              width="3"
              height="1.5"
              rx="0.75"
              fill="currentColor"
              opacity={0.6}
            />
          ))
        ) : (
          [6, 9, 12].map((height, index) => (
            <rect
              key={height}
              x={1.5 + index * 4.75}
              y={14 - height}
              width="3"
              height={height}
              rx="1"
              className={
                index < level ? "fill-foreground" : "fill-muted-foreground/30"
              }
            />
          ))
        )}
      </svg>
    </span>
  )
}

function StatusButton({
  issue,
  onAdvance,
}: {
  issue: Issue
  onAdvance: () => void
}) {
  const next = nextStatus(issue.status)
  return (
    <button
      type="button"
      onClick={onAdvance}
      aria-label={`${statusLabel(issue.status)}. Move ${issue.id} to ${statusLabel(next)}`}
      className="-m-1 flex shrink-0 rounded-full p-1 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <StatusIcon status={issue.status} />
    </button>
  )
}

function Labels({ labels }: { labels: string[] }) {
  return labels.map((label) => (
    <Badge key={label} variant="outline" className="text-muted-foreground">
      {label}
    </Badge>
  ))
}

function IssueRow({
  issue,
  compact,
  onAdvance,
}: {
  issue: Issue
  compact: boolean
  onAdvance: () => void
}) {
  const assignee = issue.assignee && PEOPLE[issue.assignee]
  return (
    <li
      className={cn(
        "flex items-center gap-3 border-b px-4 text-sm transition-colors last:border-0 hover:bg-muted/40 sm:px-6",
        compact ? "h-9" : "h-11"
      )}
    >
      <PriorityIcon priority={issue.priority} />
      <span className="hidden w-[4.5rem] shrink-0 whitespace-nowrap text-muted-foreground tabular-nums sm:block">
        {issue.id}
      </span>
      <StatusButton issue={issue} onAdvance={onAdvance} />
      <span
        className={cn(
          "min-w-0 flex-1 truncate",
          issue.status === "done" && "text-muted-foreground"
        )}
      >
        {issue.title}
      </span>
      <span className="hidden items-center gap-1 md:flex">
        <Labels labels={issue.labels} />
      </span>
      <Person name={assignee?.name} />
      <span className="hidden w-12 shrink-0 text-right text-xs text-muted-foreground sm:block">
        {issue.date}
      </span>
    </li>
  )
}

function IssueList({
  issues,
  compact,
  onAdvance,
}: {
  issues: Issue[]
  compact: boolean
  onAdvance: (id: string) => void
}) {
  const [collapsed, setCollapsed] = React.useState<IssueStatus[]>([])
  const groups = STATUSES.map((status) => ({
    ...status,
    issues: issues.filter((issue) => issue.status === status.id),
  })).filter((group) => group.issues.length > 0)

  return (
    <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
      {groups.map((group) => {
        const open = !collapsed.includes(group.id)
        return (
          <section key={group.id} className="border-b last:border-0">
            <h2>
              <button
                type="button"
                aria-expanded={open}
                onClick={() =>
                  setCollapsed((previous) =>
                    open
                      ? [...previous, group.id]
                      : previous.filter((id) => id !== group.id)
                  )
                }
                className={cn(
                  "flex h-9 w-full items-center gap-2 bg-muted/50 px-4 text-left text-sm font-medium outline-none focus-visible:bg-muted sm:px-6",
                  open && "border-b"
                )}
              >
                <span
                  className={cn(
                    "text-muted-foreground transition-transform [&>svg]:size-3.5",
                    open && "rotate-90"
                  )}
                >
                  {ICONS.chevron}
                </span>
                <StatusIcon status={group.id} />
                {group.label}
                <span className="font-normal text-muted-foreground tabular-nums">
                  {group.issues.length}
                </span>
              </button>
            </h2>
            {open && (
              <ul>
                {group.issues.map((issue) => (
                  <IssueRow
                    key={issue.id}
                    issue={issue}
                    compact={compact}
                    onAdvance={() => onAdvance(issue.id)}
                  />
                ))}
              </ul>
            )}
          </section>
        )
      })}
    </div>
  )
}

function IssueBoard({
  issues,
  compact,
  onAdvance,
}: {
  issues: Issue[]
  compact: boolean
  onAdvance: (id: string) => void
}) {
  return (
    <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">
      {STATUSES.map((status) => {
        const column = issues.filter((issue) => issue.status === status.id)
        return (
          <section
            key={status.id}
            className="flex w-72 shrink-0 flex-col gap-2 rounded-xl bg-muted/50 p-2"
          >
            <h2 className="flex h-7 items-center gap-2 px-1.5 text-sm font-medium">
              <StatusIcon status={status.id} />
              {status.label}
              <span className="font-normal text-muted-foreground tabular-nums">
                {column.length}
              </span>
            </h2>
            {column.map((issue) => (
              <article
                key={issue.id}
                className={cn(
                  "flex flex-col rounded-lg border bg-card text-sm shadow-xs",
                  compact ? "gap-1.5 p-2.5" : "gap-2.5 p-3"
                )}
              >
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="tabular-nums">{issue.id}</span>
                  <span className="ml-auto">
                    <Person
                      name={
                        issue.assignee ? PEOPLE[issue.assignee].name : undefined
                      }
                    />
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="mt-0.5">
                    <StatusButton
                      issue={issue}
                      onAdvance={() => onAdvance(issue.id)}
                    />
                  </span>
                  <span className="font-medium text-pretty">{issue.title}</span>
                </div>
                {!compact && (
                  <div className="flex flex-wrap items-center gap-1">
                    <PriorityIcon priority={issue.priority} />
                    <Labels labels={issue.labels} />
                  </div>
                )}
              </article>
            ))}
          </section>
        )
      })}
    </div>
  )
}

const VIEWS = [
  { id: "all", label: "All" },
  { id: "active", label: "Active" },
  { id: "backlog", label: "Backlog" },
] as const

type View = (typeof VIEWS)[number]["id"]

const inView = (issue: Issue, view: View) =>
  view === "all" ||
  (view === "active"
    ? issue.status === "todo" || issue.status === "in-progress"
    : issue.status === "backlog")

export function Issues({
  issues,
  setIssues,
  compact,
  board,
}: {
  issues: Issue[]
  setIssues: React.Dispatch<React.SetStateAction<Issue[]>>
  compact: boolean
  board: boolean
}) {
  const [view, setView] = React.useState<View>("all")
  const shown = issues.filter((issue) => inView(issue, view))

  const advance = (id: string) =>
    setIssues((previous) =>
      previous.map((issue) =>
        issue.id === id ? { ...issue, status: nextStatus(issue.status) } : issue
      )
    )

  const create = () =>
    setIssues((previous) => {
      const last = Math.max(
        ...previous.map((issue) => Number(issue.id.split("-")[1]))
      )
      return [
        {
          id: `ENG-${last + 1}`,
          title: "Untitled issue",
          status: "todo",
          priority: "none",
          labels: [],
          date: "Nov 28",
        },
        ...previous,
      ]
    })

  return (
    <div className="flex flex-col gap-6">
      <PageTitle
        title="Issues"
        description="What the engineering team is working on."
      >
        <Segmented
          label="Show"
          value={view}
          options={VIEWS}
          onChange={setView}
        />
        <Button size="sm" onClick={create}>
          <IconPlaceholder
            lucide="PlusIcon"
            tabler="IconPlus"
            hugeicons="PlusSignIcon"
            phosphor="PlusIcon"
            remixicon="RiAddLine"
            data-icon="inline-start"
          />
          New issue
        </Button>
      </PageTitle>
      {board ? (
        <IssueBoard issues={shown} compact={compact} onAdvance={advance} />
      ) : (
        <IssueList issues={shown} compact={compact} onAdvance={advance} />
      )}
    </div>
  )
}
