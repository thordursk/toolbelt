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

import { DemoTour, useDemoTour } from "./demo-tour"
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

const PILL =
  "h-10 rounded-full bg-background/80 text-sm shadow-lg backdrop-blur-md"

function DemoCorner({ onTour }: { onTour: () => void }) {
  return (
    <div
      {...{ [TOOLBELT_UI_ATTRIBUTE]: "" }}
      className="fixed top-3 left-3 z-[60] flex gap-2"
    >
      <BackToSite />
      <button
        type="button"
        onClick={onTour}
        className={cn(
          buttonVariants({ variant: "outline", size: "lg" }),
          PILL,
          "pr-4 pl-3"
        )}
      >
        <IconPlaceholder
          lucide="SparklesIcon"
          tabler="IconSparkles"
          hugeicons="SparklesIcon"
          phosphor="SparkleIcon"
          remixicon="RiSparklingLine"
          data-icon="inline-start"
        />
        Tour
      </button>
    </div>
  )
}

function BackToSite() {
  return (
    <Link
      href="/"
      aria-label="Back to the toolbelt site"
      className={cn(
        buttonVariants({ variant: "outline", size: "lg" }),
        PILL,
        "pr-4 pl-2.5"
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
  const tour = useDemoTour()

  return (
    <Toolbelt
      storageKey="toolbelt-demo"
      defaultSettings={{ hiddenReadouts: ["viewport"] }}
    >
      <DemoCorner onTour={tour.start} />
      <DemoTour step={tour.step} onStep={tour.setStep} onClose={tour.close} />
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
