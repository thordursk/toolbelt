"use client"

import * as React from "react"
import { useTheme } from "next-themes"

import {
  Toolbelt,
  ToolbeltBar,
  ToolbeltReadout,
  ToolbeltReadouts,
  ToolbeltSeparator,
  ToolbeltTools,
} from "@/registry/toolbelt/toolbar/toolbelt"
import { ToolbeltSettings } from "@/registry/toolbelt/toolbar/toolbelt-settings"
import {
  DesignTokensReadout,
  DesignTokensTool,
} from "@/registry/toolbelt/tools/design-tokens"
import {
  PerformanceReadout,
  PerformanceTool,
} from "@/registry/toolbelt/tools/performance"
import { ScreenshotTool } from "@/registry/toolbelt/tools/screenshot"
import {
  VIEWPORT_DEVICES,
  ViewportReadout,
  ViewportTool,
} from "@/registry/toolbelt/tools/viewport"

import { FeatureFlagsReadout, FeatureFlagsTool } from "./feature-flags"

/** The demo opens framed at a desktop's size, so the Viewport tool shows first */
const DESKTOP = VIEWPORT_DEVICES.find((device) => device.name === "Desktop")!

const noSubscription = () => () => {}

/** False on the server and during hydration, true after */
function useHydrated() {
  return React.useSyncExternalStore(
    noSubscription,
    () => true,
    () => false
  )
}

/**
 * The Design tokens tool's mode from next-themes, which owns it here. After
 * hydration only: next-themes knows the theme while hydrating, but the
 * server didn't
 */
function useThemeMode() {
  const { resolvedTheme, setTheme } = useTheme()
  const hydrated = useHydrated()
  return {
    mode: hydrated ? resolvedTheme : undefined,
    onModeChange: setTheme,
  }
}

export function DemoToolbelt() {
  const themeMode = useThemeMode()

  return (
    <Toolbelt storageKey="toolbelt-demo">
      <ToolbeltBar>
        <ToolbeltReadouts>
          <ToolbeltReadout tool="performance" label="Performance">
            <PerformanceReadout />
          </ToolbeltReadout>
          <ToolbeltSeparator />
          <ToolbeltReadout tool="viewport" label="Viewport">
            <ViewportReadout defaultFrame={DESKTOP} />
          </ToolbeltReadout>
          <ToolbeltSeparator />
          <ToolbeltReadout tool="tokens" label="Design tokens">
            <DesignTokensReadout {...themeMode} />
          </ToolbeltReadout>
          <ToolbeltSeparator />
          <ToolbeltReadout tool="flags" label="Feature flags">
            <FeatureFlagsReadout />
          </ToolbeltReadout>
        </ToolbeltReadouts>

        <ToolbeltTools>
          <PerformanceTool />
          <ViewportTool defaultFrame={DESKTOP} />
          <ScreenshotTool />
          <DesignTokensTool {...themeMode} />
          {/* The app's own tool, built from the same parts */}
          <FeatureFlagsTool />
          <ToolbeltSeparator className="mx-1" />
          <ToolbeltSettings />
        </ToolbeltTools>
      </ToolbeltBar>
    </Toolbelt>
  )
}
