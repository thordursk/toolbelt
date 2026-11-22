"use client"

import * as React from "react"
import Link from "next/link"
import { IconPlaceholder } from "@/components/icon-placeholder"
import { useTheme } from "next-themes"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import {
  TOOLBELT_UI_ATTRIBUTE,
  Toolbelt,
  ToolbeltBar,
  ToolbeltReadout,
  ToolbeltReadouts,
  ToolbeltSeparator,
  ToolbeltTools,
} from "@/registry/toolbelt/toolbar/toolbelt"
import { ToolbeltSettings } from "@/registry/toolbelt/toolbar/toolbelt-settings"
import { DesignTokensTool } from "@/registry/toolbelt/tools/design-tokens"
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

import { FeatureFlagsTool } from "./feature-flags"

const DESKTOP = VIEWPORT_DEVICES.find((device) => device.name === "Desktop")!

const noSubscription = () => () => {}

function useHydrated() {
  return React.useSyncExternalStore(
    noSubscription,
    () => true,
    () => false
  )
}

function useThemeMode() {
  const { resolvedTheme, setTheme } = useTheme()
  const hydrated = useHydrated()
  return {
    mode: hydrated ? resolvedTheme : undefined,
    onModeChange: setTheme,
  }
}

function BackToSite() {
  return (
    <Link
      href="/"
      aria-label="Back to the toolbelt site"
      {...{ [TOOLBELT_UI_ATTRIBUTE]: "" }}
      className={cn(
        buttonVariants({ variant: "outline", size: "lg" }),
        "fixed top-3 left-3 z-[60] h-10 rounded-full bg-background/80 pr-4 pl-2.5 text-sm shadow-lg backdrop-blur-md"
      )}
    >
      <IconPlaceholder
        lucide="ChevronLeftIcon"
        tabler="IconChevronLeft"
        hugeicons="ArrowLeft01Icon"
        phosphor="CaretLeftIcon"
        remixicon="RiArrowLeftSLine"
        data-icon="inline-start"
      />
      Back
    </Link>
  )
}

export function DemoToolbelt() {
  const themeMode = useThemeMode()

  return (
    <Toolbelt
      storageKey="toolbelt-demo"
      defaultSettings={{ hiddenReadouts: ["viewport"] }}
    >
      <BackToSite />
      <ToolbeltBar>
        <ToolbeltReadouts>
          <ToolbeltReadout tool="performance" label="Performance">
            <PerformanceReadout />
          </ToolbeltReadout>
          <ToolbeltReadout tool="viewport" label="Viewport">
            <ViewportReadout defaultFrame={DESKTOP} />
          </ToolbeltReadout>
        </ToolbeltReadouts>

        <ToolbeltTools>
          <PerformanceTool />
          <ViewportTool defaultFrame={DESKTOP} />
          <ScreenshotTool />
          <DesignTokensTool {...themeMode} />
          <FeatureFlagsTool />
          <ToolbeltSeparator />
          <ToolbeltSettings />
        </ToolbeltTools>
      </ToolbeltBar>
    </Toolbelt>
  )
}
