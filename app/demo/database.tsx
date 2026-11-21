"use client"

import * as React from "react"
import { IconPlaceholder } from "@/components/icon-placeholder"

import { ToolbeltTool } from "@/registry/toolbelt/toolbar/toolbelt"

/**
 * Another tool of your own, as an app would write it: the database the app
 * is connected to, and how it's doing. Here the numbers are made up; an app
 * would read them from its own health check
 */

const CONNECTION = {
  engine: "PostgreSQL 16.4",
  database: "acme_dev",
  host: "localhost:5432",
  pool: { used: 4, size: 10 },
  migration: "0042_add_invoices",
}

/** The round trip to the database, jittering as a live one would */
function usePing() {
  const [ping, setPing] = React.useState(12)
  React.useEffect(() => {
    const interval = setInterval(
      () => setPing(9 + Math.floor(Math.random() * 8)),
      2000
    )
    return () => clearInterval(interval)
  }, [])
  return ping
}

function DatabasePanel() {
  const ping = usePing()
  const rows = [
    ["Database", CONNECTION.database],
    ["Host", CONNECTION.host],
    ["Ping", `${ping} ms`],
    ["Pool", `${CONNECTION.pool.used} / ${CONNECTION.pool.size}`],
    ["Migrations", "Up to date"],
  ]
  return (
    <div className="flex flex-col gap-2 p-3">
      <div className="flex items-center gap-2">
        <span className="relative flex size-2">
          <span className="absolute inset-0 animate-ping rounded-full bg-emerald-500 opacity-60 motion-reduce:hidden" />
          <span className="relative size-2 rounded-full bg-emerald-500" />
        </span>
        <span className="font-medium">Connected</span>
        <span className="ml-auto text-muted-foreground">
          {CONNECTION.engine}
        </span>
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
        {rows.map(([label, value]) => (
          <React.Fragment key={label}>
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="text-right font-mono tabular-nums">{value}</dd>
          </React.Fragment>
        ))}
      </dl>
      <span className="text-muted-foreground">
        Last migration{" "}
        <span className="font-mono text-foreground">
          {CONNECTION.migration}
        </span>
      </span>
    </div>
  )
}

/** The tool: a popover of the connection's status */
function DatabaseTool() {
  return (
    <ToolbeltTool
      id="database"
      label="Database"
      icon={
        <IconPlaceholder
          lucide="DatabaseIcon"
          tabler="IconDatabase"
          hugeicons="Database01Icon"
          phosphor="DatabaseIcon"
          remixicon="RiDatabase2Line"
        />
      }
      display="popover"
      width={280}
    >
      <DatabasePanel />
    </ToolbeltTool>
  )
}

export { DatabaseTool }
