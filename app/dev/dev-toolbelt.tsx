"use client"

import * as React from "react"
import { ListChecksIcon } from "lucide-react"
import { useTheme } from "next-themes"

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
  DesignTokensReadout,
  DesignTokensTool,
} from "@/registry/toolbelt/tools/design-tokens"
import { ScreenshotTool } from "@/registry/toolbelt/tools/screenshot"
import {
  ViewportReadout,
  ViewportTool,
} from "@/registry/toolbelt/tools/viewport"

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

/** What to try, shown in the Checks tool */
const CHECKS = [
  "Each tool button opens its window above the button; Screenshot is a popover instead, and closes on a click away.",
  "Clicking a readout opens the same tool as its button.",
  "Windows drag by the title bar, resize from the corner and stack in focus order.",
  "Open windows and dragged positions survive a reload.",
  "As the page narrows, labels go first, then tools move into the More (⋯) menu; Settings always stays in the bar.",
  "⌘. (Ctrl+. elsewhere) hides and shows the bar; hiding offers Undo. Tooltips wait a moment before showing.",
  "The end of the page scrolls clear of the bar, and the sticky header sits below a top bar.",
  "Settings (the cog) open in a popover: move the bar to each edge, and windows, tooltips and the Viewport frame follow it.",
  "Settings: tool labels, readouts and making room for the bar apply at once and survive a reload; the resets work.",
  "Settings › Tools: hide and show tools, and drag them (or use the arrow keys on a grip) to reorder the bar.",
  "Screenshot: copies or downloads the screen or the full page without the toolbelt; while Viewport frames the page, the frame's page.",
  "Hide lives in the settings popover, beside the resets.",
  "Tokens: colours with contrast for -foreground pairs, the radius and type scales; the Light and Dark switch follows next-themes, in the Viewport frame too.",
  "Viewport: a device frames this page in an iframe, scaled to fit; its media queries follow the frame's width.",
  "Viewport: the grips resize the frame, Rotate swaps its sides, and W and H commit on Enter or blur.",
  "Viewport: the frame has no toolbelt of its own, and the hide shortcut works with focus inside it.",
]

export function DevToolbelt() {
  const themeMode = useThemeMode()

  return (
    <Toolbelt storageKey="toolbelt-dev">
      <ToolbeltBar>
        <ToolbeltReadouts>
          <ToolbeltReadout tool="viewport" label="Viewport">
            <ViewportReadout />
          </ToolbeltReadout>
          <ToolbeltSeparator />
          <ToolbeltReadout tool="tokens" label="Design tokens">
            <DesignTokensReadout {...themeMode} />
          </ToolbeltReadout>
        </ToolbeltReadouts>

        <ToolbeltTools>
          <ToolbeltTool
            id="checks"
            label="Checks"
            icon={<ListChecksIcon />}
            width={380}
            height={420}
          >
            <ol className="flex list-decimal flex-col gap-2 py-3 pr-3 pl-8 text-xs">
              {CHECKS.map((check) => (
                <li key={check}>{check}</li>
              ))}
            </ol>
          </ToolbeltTool>
          <ViewportTool />
          <ScreenshotTool />
          <DesignTokensTool {...themeMode} />
          <ToolbeltSeparator className="mx-1" />
          <ToolbeltSettings />
        </ToolbeltTools>
      </ToolbeltBar>
    </Toolbelt>
  )
}
