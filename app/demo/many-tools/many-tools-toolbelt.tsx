"use client"

import {
  BellIcon,
  BugIcon,
  CloudIcon,
  CodeIcon,
  CpuIcon,
  DatabaseIcon,
  FileTextIcon,
  FlagIcon,
  GlobeIcon,
  HardDriveIcon,
  KeyIcon,
  LayersIcon,
  LockIcon,
  MailIcon,
  MapIcon,
  NetworkIcon,
  PaletteIcon,
  RocketIcon,
  SearchIcon,
  ServerIcon,
  ShieldIcon,
  TerminalIcon,
  UsersIcon,
  ZapIcon,
} from "lucide-react"

import {
  Toolbelt,
  ToolbeltBar,
  ToolbeltReadout,
  ToolbeltReadouts,
  ToolbeltSeparator,
  ToolbeltTool,
  ToolbeltTools,
} from "@/registry/toolbelt/toolbar/toolbelt"
import { ToolbeltSettings } from "@/registry/toolbelt/toolbar/toolbelt-settings"

/**
 * A toolbelt with more tools than any bar has room for, each empty, to see
 * how the bar, its More menu and the settings hold up: a mix of windows and
 * popovers, two marked active, and three readouts
 */

const TOOLS = [
  { id: "flags", label: "Flags", icon: <FlagIcon /> },
  { id: "users", label: "Users", icon: <UsersIcon /> },
  { id: "database", label: "Database", icon: <DatabaseIcon /> },
  { id: "network", label: "Network", icon: <NetworkIcon /> },
  { id: "logs", label: "Logs", icon: <FileTextIcon /> },
  { id: "errors", label: "Errors", icon: <BugIcon /> },
  { id: "auth", label: "Auth", icon: <KeyIcon /> },
  { id: "permissions", label: "Permissions", icon: <ShieldIcon /> },
  { id: "cache", label: "Cache", icon: <HardDriveIcon /> },
  { id: "queues", label: "Queues", icon: <LayersIcon /> },
  { id: "api", label: "API", icon: <ServerIcon /> },
  { id: "locale", label: "Locale", icon: <GlobeIcon /> },
  { id: "search", label: "Search", icon: <SearchIcon /> },
  { id: "notifications", label: "Notifications", icon: <BellIcon /> },
  { id: "email", label: "Email", icon: <MailIcon /> },
  { id: "routes", label: "Routes", icon: <MapIcon /> },
  { id: "theme", label: "Theme", icon: <PaletteIcon /> },
  { id: "deploys", label: "Deploys", icon: <RocketIcon /> },
  { id: "console", label: "Console", icon: <TerminalIcon /> },
  { id: "components", label: "Components", icon: <CodeIcon /> },
  { id: "storage", label: "Storage", icon: <CloudIcon /> },
  { id: "secrets", label: "Secrets", icon: <LockIcon /> },
  { id: "cpu", label: "CPU", icon: <CpuIcon /> },
  { id: "events", label: "Events", icon: <ZapIcon /> },
] as const

// Every third tool opens as a popover, as quick tools do
const display = (index: number) => (index % 3 === 2 ? "popover" : "window")

// Two tools changing the page, which dots their buttons
const ACTIVE = new Set(["flags", "locale"])

function EmptyPanel({ label }: { label: string }) {
  return (
    <p className="p-3 text-xs text-muted-foreground">
      {label} is an empty tool, for testing the bar&apos;s layout.
    </p>
  )
}

export function ManyToolsToolbelt() {
  return (
    <Toolbelt storageKey="toolbelt-many-tools">
      <ToolbeltBar>
        <ToolbeltReadouts>
          <ToolbeltReadout tool="flags" label="Flags">
            3 on
          </ToolbeltReadout>
          <ToolbeltReadout tool="users" label="Users">
            admin
          </ToolbeltReadout>
          <ToolbeltReadout tool="locale" label="Locale">
            en-GB
          </ToolbeltReadout>
        </ToolbeltReadouts>
        <ToolbeltTools>
          {TOOLS.map((tool, index) => (
            <ToolbeltTool
              key={tool.id}
              id={tool.id}
              label={tool.label}
              icon={tool.icon}
              display={display(index)}
              active={ACTIVE.has(tool.id)}
              width={280}
              height={160}
            >
              <EmptyPanel label={tool.label} />
            </ToolbeltTool>
          ))}
          <ToolbeltSeparator />
          <ToolbeltSettings />
        </ToolbeltTools>
      </ToolbeltBar>
    </Toolbelt>
  )
}
