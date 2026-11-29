"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import {
  ActivityIcon,
  CameraIcon,
  EllipsisVerticalIcon,
  GripVerticalIcon,
  MonitorSmartphoneIcon,
  RouteIcon,
} from "lucide-react"

import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

import { BUTTON_SHAPE, DOCK_SHAPE } from "./bar-parts"

const EXCUSES = [
  "Off, as it should be.",
  "Nope. Still not there.",
  "Mocking it won't make it real.",
  "Flags can't fix a missing page.",
  "Okay, you're persistent.",
  "Try the demo instead. It exists.",
]

const SNAP_BACK_MS = 600

function Row({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-center justify-between gap-4 px-3.5 py-2.5 text-xs">
      <span className="text-muted-foreground">{label}</span>
      {children}
    </div>
  )
}

const Divider = () => <span className="h-4 w-px shrink-0 bg-border" />

export function LostTool() {
  const pathname = usePathname()
  const [on, setOn] = React.useState(false)
  const [tries, setTries] = React.useState(0)

  React.useEffect(() => {
    if (!on) return
    const timer = setTimeout(() => {
      setOn(false)
      setTries((count) => Math.min(count + 1, EXCUSES.length - 1))
    }, SNAP_BACK_MS)
    return () => clearTimeout(timer)
  }, [on])

  return (
    <div className="flex flex-col items-center gap-2.5">
      <div className="w-full max-w-60 overflow-hidden rounded-xl border bg-popover text-left text-popover-foreground shadow-lg">
        <div className="flex items-center gap-2 border-b px-3.5 py-2.5 text-xs font-medium">
          <RouteIcon className="size-3.5 text-muted-foreground" />
          Route
        </div>
        <Row label="Path">
          <span className="truncate font-mono text-xs text-foreground">
            {pathname}
          </span>
        </Row>
        <Row label="Status">
          <span className="flex items-center gap-2 font-mono text-xs text-foreground">
            <span className="size-1.5 rounded-full bg-red-500" />
            404
          </span>
        </Row>
        <div className="border-t">
          <Row label="Page exists">
            <Switch
              size="sm"
              checked={on}
              onCheckedChange={(checked) => checked && setOn(true)}
              aria-label="Page exists"
            />
          </Row>
          <p
            aria-live="polite"
            className="px-3.5 pb-2.5 text-[0.6875rem] text-muted-foreground"
          >
            {on ? "Flipping…" : EXCUSES[tries]}
          </p>
        </div>
      </div>

      <div
        aria-hidden="true"
        className={cn(
          "flex h-11 items-center gap-1 border bg-background p-1.5 font-mono text-xs text-muted-foreground shadow-lg",
          DOCK_SHAPE
        )}
      >
        <span className="flex h-8 w-4 shrink-0 items-center justify-center text-muted-foreground/60 [&>svg]:size-3.5">
          <GripVerticalIcon />
        </span>
        <Divider />
        <span className="flex h-8 items-center gap-1.5 px-2.5 whitespace-nowrap">
          <span className="size-1.5 rounded-full bg-red-500" />
          <span className="text-foreground">404</span>
        </span>
        <Divider />
        <div className="flex shrink-0 items-center">
          {[ActivityIcon, MonitorSmartphoneIcon, CameraIcon, RouteIcon].map(
            (Icon, index) => (
              <span
                key={index}
                className={cn(
                  "flex size-8 items-center justify-center",
                  index === 3 && "bg-muted text-foreground",
                  BUTTON_SHAPE
                )}
              >
                <Icon className="size-4" />
              </span>
            )
          )}
        </div>
        <Divider />
        <span className="flex size-8 shrink-0 items-center justify-center [&>svg]:size-4">
          <EllipsisVerticalIcon />
        </span>
      </div>
    </div>
  )
}
