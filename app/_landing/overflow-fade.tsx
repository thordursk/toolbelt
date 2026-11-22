"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

type Size = { width: number; height: number }

const FADE_DOWN = "linear-gradient(to bottom, black 75%, transparent)"
const FADE_RIGHT = "linear-gradient(to right, black 80%, transparent)"

export const fadesFor = (size: Size, room: Size | null) =>
  (room &&
    [
      size.height > room.height && FADE_DOWN,
      size.width > room.width && FADE_RIGHT,
    ]
      .filter(Boolean)
      .join(", ")) ||
  "none"

const contentBox = (node: HTMLElement): Size => {
  const style = getComputedStyle(node)
  return {
    width:
      node.clientWidth -
      parseFloat(style.paddingLeft) -
      parseFloat(style.paddingRight),
    height:
      node.clientHeight -
      parseFloat(style.paddingTop) -
      parseFloat(style.paddingBottom),
  }
}

export function OverflowFade({
  size,
  className,
  children,
}: {
  size: Size
  className?: string
  children: React.ReactNode
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [room, setRoom] = React.useState<Size | null>(null)

  React.useLayoutEffect(() => {
    const node = ref.current
    if (!node) return
    const measure = () => setRoom(contentBox(node))
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className={cn(
        "[mask-image:var(--fade)] [mask-composite:intersect]",
        className
      )}
      style={{ "--fade": fadesFor(size, room) } as React.CSSProperties}
    >
      {children}
    </div>
  )
}
