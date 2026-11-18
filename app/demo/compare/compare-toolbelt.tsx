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
import {
  AgentationLogo,
  ReactQueryLogo,
  ReactScanLogo,
  TanStackLogo,
} from "@/app/_landing/logos"

import { DatabaseTool } from "../database"
import { FeatureFlagsReadout, FeatureFlagsTool } from "../feature-flags"

/**
 * The landing page's "with toolbelt" picture, run for real: the toolbelt
 * with the devtools the "without" picture scatters over the page, each a
 * ToolbeltTool. The built-in tools, the flags and the database are the real
 * ones (the database's numbers made up); the third-party devtools aren't
 * installed here, so each window says what it would hold
 */

const DEVTOOLS = [
  {
    id: "query",
    label: "Query",
    icon: <ReactQueryLogo />,
    panel: "<ReactQueryDevtoolsPanel />",
    from: "@tanstack/react-query-devtools",
  },
  {
    id: "router",
    label: "Router",
    icon: <TanStackLogo />,
    panel: "<TanStackRouterDevtoolsPanel />",
    from: "@tanstack/react-router-devtools",
  },
  {
    id: "annotate",
    label: "Annotate",
    icon: <AgentationLogo />,
    panel: "<Agentation />",
    from: "agentation",
  },
  {
    id: "scan",
    label: "Scan",
    icon: <ReactScanLogo />,
    panel: "setOptions({ enabled })",
    from: "react-scan",
  },
]

/** What a third-party devtool's window holds, once it's installed */
function Stand({ panel, from }: { panel: string; from: string }) {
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
  /** The size the Viewport tool frames the page at until one is picked */
  defaultFrame?: ViewportFrame | null
}) {
  const [query, router, annotate, scan] = DEVTOOLS
  const tool = (devtool: (typeof DEVTOOLS)[number]) => (
    <ToolbeltTool
      key={devtool.id}
      id={devtool.id}
      label={devtool.label}
      icon={devtool.icon}
      display="popover"
      width={300}
    >
      <Stand panel={devtool.panel} from={devtool.from} />
    </ToolbeltTool>
  )

  return (
    <Toolbelt
      storageKey={storageKey}
      // The bar lies over the page's foot rather than padding the body, so
      // the page stays one screen tall and can't scroll in its frame. Off by
      // default too; said here, as the page depends on it
      defaultSettings={{ reserveSpace: false }}
    >
      <ToolbeltBar>
        <ToolbeltReadouts>
          <ToolbeltReadout tool="performance" label="Performance">
            <PerformanceReadout />
          </ToolbeltReadout>
          <ToolbeltReadout tool="flags" label="Feature flags">
            <FeatureFlagsReadout />
          </ToolbeltReadout>
        </ToolbeltReadouts>

        <ToolbeltTools>
          {tool(query)}
          {tool(router)}
          <FeatureFlagsTool />
          <DatabaseTool />
          {tool(annotate)}
          {tool(scan)}
          <ViewportTool defaultFrame={defaultFrame} />
          <PerformanceTool />
          <ToolbeltSeparator />
          <ToolbeltSettings />
        </ToolbeltTools>
      </ToolbeltBar>
    </Toolbelt>
  )
}
