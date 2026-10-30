"use client"

import * as React from "react"
import {
  ActivityIcon,
  BugIcon,
  CookieIcon,
  DatabaseIcon,
  FlagIcon,
  FlaskConicalIcon,
  GaugeIcon,
  KeyRoundIcon,
  LanguagesIcon,
  ListChecksIcon,
  NetworkIcon,
  PaletteIcon,
  ShieldIcon,
  SunMoonIcon,
  TerminalIcon,
} from "lucide-react"
import { useTheme } from "next-themes"

import { Button } from "@/components/ui/button"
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
import { ScreenshotTool } from "@/registry/toolbelt/tools/screenshot"
import {
  ViewportReadout,
  ViewportTool,
} from "@/registry/toolbelt/tools/viewport"

// Stand-in tools for exercising the toolbelt's parts until the real ones exist

const noSubscription = () => () => {}

/** False on the server and during hydration, true after */
function useHydrated() {
  return React.useSyncExternalStore(
    noSubscription,
    () => true,
    () => false
  )
}

function ThemeReadout() {
  const { resolvedTheme } = useTheme()
  // next-themes knows the theme while hydrating, but the server didn't
  return <>{(useHydrated() && resolvedTheme) || "–"}</>
}

function ThemePanel() {
  const { theme, setTheme } = useTheme()
  return (
    <div className="flex flex-col gap-2 p-3 text-xs">
      <p className="text-muted-foreground">Theme: {theme}</p>
      <div className="flex gap-1">
        {["light", "dark", "system"].map((option) => (
          <Button
            key={option}
            size="xs"
            variant={theme === option ? "default" : "outline"}
            onClick={() => setTheme(option)}
          >
            {option}
          </Button>
        ))}
      </div>
    </div>
  )
}

/** What to try, shown in the Checks tool */
const CHECKS = [
  "Each tool button opens its window above the button; Theme is a popover instead, and closes on a click away.",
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
  "Viewport: a device frames this page in an iframe, scaled to fit; its media queries follow the frame's width.",
  "Viewport: the grips resize the frame, Rotate swaps its sides, and W and H commit on Enter or blur.",
  "Viewport: the frame has no toolbelt of its own, and the hide shortcut works with focus inside it.",
]

/**
 * Empty tools, to see how the bar copes with many: half windows, half
 * popovers. Hide them in Settings › Tools
 */
const STRESS_TOOLS = [
  { label: "Performance", icon: <ActivityIcon /> },
  { label: "Network", icon: <NetworkIcon /> },
  { label: "Storage", icon: <DatabaseIcon /> },
  { label: "Cookies", icon: <CookieIcon /> },
  { label: "Flags", icon: <FlagIcon /> },
  { label: "Console", icon: <TerminalIcon /> },
  { label: "Vitals", icon: <GaugeIcon /> },
  { label: "Palette", icon: <PaletteIcon /> },
  { label: "Auth", icon: <KeyRoundIcon /> },
  { label: "Locale", icon: <LanguagesIcon /> },
  { label: "Security", icon: <ShieldIcon /> },
  { label: "Errors", icon: <BugIcon /> },
]

export function DevToolbelt() {
  const [flagged, setFlagged] = React.useState(false)

  return (
    <Toolbelt storageKey="toolbelt-dev">
      <ToolbeltBar>
        <ToolbeltReadouts>
          <ToolbeltReadout tool="viewport" label="Viewport">
            <ViewportReadout />
          </ToolbeltReadout>
          <ToolbeltSeparator />
          <ToolbeltReadout tool="theme" label="Theme">
            <ThemeReadout />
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
          <ToolbeltTool
            id="theme"
            label="Theme"
            icon={<SunMoonIcon />}
            display="popover"
            width={240}
          >
            <ThemePanel />
          </ToolbeltTool>
          <ToolbeltTool
            id="active"
            label="Active"
            icon={<FlaskConicalIcon />}
            width={300}
            height={140}
            active={flagged}
          >
            <div className="flex flex-col items-start gap-2 p-3 text-xs">
              <p className="text-muted-foreground">
                A tool that changes the page marks its button with a dot.
              </p>
              <Button
                size="xs"
                variant="outline"
                onClick={() => setFlagged(!flagged)}
              >
                {flagged ? "Clear" : "Mark active"}
              </Button>
            </div>
          </ToolbeltTool>
          {STRESS_TOOLS.map((tool, index) => (
            <ToolbeltTool
              key={tool.label}
              id={`stress-${tool.label.toLowerCase()}`}
              label={tool.label}
              icon={tool.icon}
              display={index % 2 === 0 ? "window" : "popover"}
              width={280}
              height={160}
            >
              <p className="p-3 text-xs text-muted-foreground">
                An empty {tool.label} tool, for stress testing the bar.
              </p>
            </ToolbeltTool>
          ))}
          <ToolbeltSeparator className="mx-1" />
          <ToolbeltSettings />
        </ToolbeltTools>
      </ToolbeltBar>
    </Toolbelt>
  )
}
