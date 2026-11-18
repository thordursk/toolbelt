"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/** How far the page scrolls before the header takes its pill */
const SCROLL_THRESHOLD = 16

/**
 * The header's bar: bare and as wide as the page at the top, then, once the
 * page scrolls a little, a narrower pill with a background, border and
 * shadow, easing between the two
 */
export function HeaderShell({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  const [scrolled, setScrolled] = React.useState(false)

  React.useEffect(() => {
    const update = () => setScrolled(window.scrollY > SCROLL_THRESHOLD)
    // A page loaded part-way down starts as the pill
    update()
    window.addEventListener("scroll", update, { passive: true })
    return () => window.removeEventListener("scroll", update)
  }, [])

  return (
    <div
      data-scrolled={scrolled ? "" : undefined}
      className={cn(
        "pointer-events-auto mx-auto flex h-14 max-w-5xl items-center justify-between gap-6 rounded-full border border-transparent pr-2.5 pl-5 transition-[max-width,background-color,border-color,box-shadow] duration-300 ease-out motion-reduce:transition-none",
        "data-scrolled:max-w-2xl data-scrolled:border-border data-scrolled:bg-background/70 data-scrolled:shadow-sm data-scrolled:backdrop-blur-md data-scrolled:supports-[backdrop-filter]:bg-background/60",
        className
      )}
    >
      {children}
    </div>
  )
}
