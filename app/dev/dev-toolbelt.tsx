"use client"

import * as React from "react"
import { CameraIcon, FlaskConicalIcon, SunMoonIcon } from "lucide-react"
import { useTheme } from "next-themes"

import { Button } from "@/components/ui/button"
import {
  Toolbelt,
  ToolbeltAction,
  ToolbeltBar,
  ToolbeltHide,
  ToolbeltReadout,
  ToolbeltReadouts,
  ToolbeltSeparator,
  ToolbeltTool,
  ToolbeltTools,
} from "@/registry/toolbelt/toolbar/toolbelt"
import { ToolbeltSettings } from "@/registry/toolbelt/toolbar/toolbelt-settings"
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
          <ViewportTool />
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
          <ToolbeltSeparator className="mx-1" />
          <ToolbeltAction
            label="Action"
            onClick={() => console.log("toolbelt action")}
          >
            <CameraIcon />
          </ToolbeltAction>
          <ToolbeltSettings />
          <ToolbeltHide />
        </ToolbeltTools>
      </ToolbeltBar>
    </Toolbelt>
  )
}
