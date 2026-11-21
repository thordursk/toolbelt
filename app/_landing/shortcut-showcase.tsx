"use client"

import * as React from "react"
import {
  ActivityIcon,
  CameraIcon,
  EllipsisVerticalIcon,
  GripVerticalIcon,
  MonitorSmartphoneIcon,
} from "lucide-react"

import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { cn } from "@/lib/utils"

import { BUTTON_SHAPE, DOCK_SHAPE } from "./bar-parts"

/** How long the hidden notice stays, as the toolbelt keeps it */
const HIDDEN_NOTICE_MS = 6000

/** How long a key shows as pressed */
const PRESS_MS = 160

// The toolbelt's own shortcut, matched the way it matches it: Mod+. on the
// physical key, without other modifiers
const isMacPlatform = () => /Mac|iPhone|iPad/.test(navigator.userAgent)
const isToggleShortcut = (e: KeyboardEvent) =>
  (isMacPlatform() ? e.metaKey && !e.ctrlKey : e.ctrlKey && !e.metaKey) &&
  !e.shiftKey &&
  !e.altKey &&
  e.code === "Period"

const noSubscription = () => () => {}

/**
 * The shortcut's keys, for the platform: ⌘ and . on a Mac, Ctrl and .
 * elsewhere, and on the server
 */
function useModifierKey() {
  const isMac = React.useSyncExternalStore(
    noSubscription,
    isMacPlatform,
    () => false
  )
  return isMac ? "⌘" : "Ctrl"
}

/**
 * Hiding and showing the bar, to try: a page in a frame with a bar along its
 * bottom, which the shortcut hides and brings back, here as in an app. The
 * keys under it do the same when clicked. Drawn, not run, like the diagram
 * above it
 */
export function ShortcutShowcase() {
  const modifier = useModifierKey()
  const [hidden, setHidden] = React.useState(false)
  const [notice, setNotice] = React.useState(false)
  const [pressed, setPressed] = React.useState(false)

  const toggle = () => {
    setHidden(!hidden)
    setNotice(!hidden)
    setPressed(true)
  }

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!isToggleShortcut(e) || e.repeat) return
      e.preventDefault()
      toggle()
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  })

  React.useEffect(() => {
    if (!pressed) return
    const timer = setTimeout(() => setPressed(false), PRESS_MS)
    return () => clearTimeout(timer)
  }, [pressed])

  React.useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(false), HIDDEN_NOTICE_MS)
    return () => clearTimeout(timer)
  }, [notice])

  const keyClass = cn(
    "h-7 min-w-7 rounded-md border border-b-2 bg-background px-1.5 text-sm text-foreground transition-transform motion-reduce:transition-none",
    pressed && "translate-y-px border-b"
  )

  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-sm font-medium">Hide it and show it</h3>
      <p className="text-sm text-pretty text-muted-foreground">
        Press <Kbd>{modifier}.</Kbd> anywhere in your app to hide the bar, and
        again to bring it back, or hide it from the settings. It stays hidden
        across reloads until you do.
      </p>

      {/* The page, as a browser shows it, with the bar along its bottom */}
      <div className="relative mt-2 flex h-64 flex-col overflow-hidden rounded-xl border bg-muted/30 sm:h-72">
        <div className="flex h-8 shrink-0 items-center gap-1.5 border-b bg-background px-3">
          {[0, 1, 2].map((dot) => (
            <span
              key={dot}
              className="size-2.5 rounded-full bg-muted-foreground/20"
            />
          ))}
          <span className="mx-auto h-4 w-40 max-w-[50%] rounded-md bg-muted" />
        </div>

        <div
          aria-hidden="true"
          className="flex flex-col items-center gap-3 px-6 pt-10 opacity-40"
        >
          <span className="h-2 w-20 rounded-full bg-muted-foreground/25" />
          <span className="h-5 w-3/4 max-w-sm rounded-full bg-foreground/20" />
          <span className="h-5 w-1/2 max-w-60 rounded-full bg-foreground/20" />
          <span className="mt-1 h-2 w-2/3 max-w-xs rounded-full bg-muted-foreground/20" />
        </div>

        {/* The bar, slid off the page's bottom edge while hidden */}
        <div
          aria-hidden="true"
          className={cn(
            "absolute inset-x-0 bottom-3 flex justify-center transition-[translate,opacity] duration-300 ease-out motion-reduce:transition-none",
            hidden &&
              "pointer-events-none translate-y-[calc(100%+1rem)] opacity-0"
          )}
        >
          <div
            className={cn(
              "flex h-12 items-center gap-1 border bg-background p-1.5 font-mono text-xs text-muted-foreground shadow-lg",
              DOCK_SHAPE
            )}
          >
            <span className="flex h-8 w-4 items-center justify-center text-muted-foreground/60 [&>svg]:size-3.5">
              <GripVerticalIcon />
            </span>
            <span className="h-4 w-px bg-border" />
            <span className="flex items-center gap-1.5 px-2 whitespace-nowrap">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              <span className="text-foreground">60</span> fps
            </span>
            <span className="h-4 w-px bg-border" />
            {[
              <ActivityIcon key="a" />,
              <MonitorSmartphoneIcon key="b" />,
              <CameraIcon key="c" />,
            ].map((icon) => (
              <span
                key={icon.key}
                className={cn(
                  "flex size-8 items-center justify-center [&>svg]:size-4",
                  BUTTON_SHAPE
                )}
              >
                {icon}
              </span>
            ))}
            <span className="h-4 w-px bg-border" />
            <span className="flex size-8 items-center justify-center [&>svg]:size-4">
              <EllipsisVerticalIcon />
            </span>
          </div>
        </div>

        {/* The notice the toolbelt leaves for a while once hidden */}
        <div
          role="status"
          className={cn(
            "absolute right-3 bottom-3 flex items-center gap-2 rounded-lg border bg-popover py-1.5 pr-1.5 pl-3 text-xs text-popover-foreground shadow-lg transition-[translate,opacity] duration-200 motion-reduce:transition-none",
            hidden && notice
              ? "opacity-100"
              : "pointer-events-none translate-y-2 opacity-0"
          )}
        >
          {hidden && notice && (
            <>
              Dev tools hidden
              <Kbd>{modifier}.</Kbd>
              <button
                type="button"
                onClick={toggle}
                className="h-6 rounded-md border bg-background px-2 font-medium hover:bg-muted"
              >
                Undo
              </button>
            </>
          )}
        </div>
      </div>

      {/* The keys, to press here, or to click */}
      <div className="flex items-center justify-center gap-3 pt-1 text-sm text-muted-foreground">
        <button
          type="button"
          onClick={toggle}
          aria-label={hidden ? "Show the bar" : "Hide the bar"}
          className="rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <KbdGroup>
            <Kbd className={keyClass}>{modifier}</Kbd>
            <Kbd className={keyClass}>.</Kbd>
          </KbdGroup>
        </button>
        <span>{hidden ? "to show the bar" : "to hide the bar"}</span>
      </div>
    </div>
  )
}
