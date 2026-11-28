"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

type Spot = {
  top: number
  left: number
  width: number
  height: number
  shown: boolean
  sliding: boolean
}

const HIDDEN: Spot = {
  top: 0,
  left: 0,
  width: 0,
  height: 0,
  shown: false,
  sliding: false,
}

export function HoverList({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  const [spot, setSpot] = React.useState<Spot>(HIDDEN)

  const moveTo = (row: HTMLElement) =>
    setSpot((previous) => ({
      top: row.offsetTop,
      left: row.offsetLeft,
      width: row.offsetWidth,
      height: row.offsetHeight,
      shown: true,
      sliding: previous.shown,
    }))

  const hide = () =>
    setSpot((previous) => ({ ...previous, shown: false, sliding: false }))

  const rowOf = (target: EventTarget) =>
    target instanceof Element
      ? target.closest<HTMLElement>("[data-hover-row]")
      : null

  return (
    <ul
      className={cn("relative", className)}
      onPointerOver={(event) => {
        const row = rowOf(event.target)
        if (row) moveTo(row)
        else if (event.target !== event.currentTarget) hide()
      }}
      onPointerLeave={hide}
      onFocus={(event) => {
        const row = rowOf(event.target)
        if (row?.matches(":focus-visible")) moveTo(row)
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) hide()
      }}
    >
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute top-0 left-0 rounded-lg bg-muted/60 ease-out motion-reduce:transition-none!",
          spot.shown
            ? spot.sliding
              ? "opacity-100 transition-[translate,width,height] duration-200"
              : "opacity-100 transition-none"
            : "opacity-0 transition-opacity duration-200"
        )}
        style={{
          translate: `${spot.left}px ${spot.top}px`,
          width: spot.width,
          height: spot.height,
        }}
      />
      {children}
    </ul>
  )
}
