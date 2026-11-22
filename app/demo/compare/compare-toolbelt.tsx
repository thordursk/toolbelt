"use client"

import * as React from "react"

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
import {
  PerformanceReadout,
  PerformanceTool,
} from "@/registry/toolbelt/tools/performance"
import {
  ViewportTool,
  type ViewportFrame,
} from "@/registry/toolbelt/tools/viewport"
import { ReactQueryLogo, ReactScanLogo } from "@/app/_landing/logos"

import { FeatureFlagsTool } from "../feature-flags"

const DEVTOOLS = [
  {
    id: "query",
    label: "Query",
    icon: <ReactQueryLogo />,
    panel: "<ReactQueryDevtoolsPanel />",
    from: "@tanstack/react-query-devtools",
  },
  {
    id: "scan",
    label: "Scan",
    icon: <ReactScanLogo />,
    panel: "setOptions({ enabled })",
    from: "react-scan",
  },
]

function DevtoolStandIn({ panel, from }: { panel: string; from: string }) {
  return (
    <div className="flex flex-col gap-1.5 p-3 text-xs">
      <code className="font-mono text-foreground">{panel}</code>
      <span className="text-muted-foreground">
        From <span className="font-mono">{from}</span>, in this window
      </span>
    </div>
  )
}

export function CompareToolbelt({
  storageKey = "toolbelt-compare",
  defaultFrame,
}: {
  storageKey?: string
  defaultFrame?: ViewportFrame | null
}) {
  const [query, scan] = DEVTOOLS
  const tool = (devtool: (typeof DEVTOOLS)[number]) => (
    <ToolbeltTool
      key={devtool.id}
      id={devtool.id}
      label={devtool.label}
      icon={devtool.icon}
      display="popover"
      width={300}
    >
      <DevtoolStandIn panel={devtool.panel} from={devtool.from} />
    </ToolbeltTool>
  )

  return (
    <Toolbelt storageKey={storageKey} defaultSettings={{ reserveSpace: false }}>
      <ToolbeltBar>
        <ToolbeltReadouts>
          <ToolbeltReadout tool="performance" label="Performance">
            <PerformanceReadout />
          </ToolbeltReadout>
        </ToolbeltReadouts>

        <ToolbeltTools>
          {tool(query)}
          <FeatureFlagsTool />
          {tool(scan)}
          {defaultFrame && <ViewportTool defaultFrame={defaultFrame} />}
          <PerformanceTool />
          <ToolbeltSeparator />
          <ToolbeltSettings />
        </ToolbeltTools>
      </ToolbeltBar>
    </Toolbelt>
  )
}
