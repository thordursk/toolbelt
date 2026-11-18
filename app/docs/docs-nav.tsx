"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/** How far below the top of the window a section counts as the one being read */
const READING_LINE_PX = 140

/**
 * The scroll position each section becomes the current one at: when its top
 * reaches the reading line. Sections near the page's end may never get there,
 * as the page runs out first; those share the last stretch of scrolling
 * evenly instead, so each gets its turn and the last lands at the bottom
 */
function activationPoints(tops: number[], maxScroll: number) {
  const points = tops.map((top) => top - READING_LINE_PX)
  const firstUnreachable = points.findIndex((point) => point > maxScroll - 2)
  if (firstUnreachable === -1) return points
  const start = Math.max(0, points[firstUnreachable - 1] ?? 0)
  const unreachable = points.length - firstUnreachable
  return points.map((point, index) =>
    index < firstUnreachable
      ? point
      : start +
        ((maxScroll - start) * (index - firstUnreachable + 1)) / unreachable
  )
}

/**
 * The page's sections, with the one in view picked out: the last section whose
 * top has passed the reading line, with the page's last stretch shared out
 * among the sections too far down to reach it
 */
export function DocsNav({
  sections,
}: {
  sections: { id: string; label: string }[]
}) {
  const [current, setCurrent] = React.useState<string | undefined>(
    sections[0]?.id
  )
  // A section picked in the nav stays picked through the scroll its link
  // starts, even where the page bottoms out short of it, until the reader
  // scrolls themselves
  const picked = React.useRef<string | null>(null)

  React.useEffect(() => {
    // A handful of reads a scroll, and React skips the render when it's unchanged
    const update = () => {
      if (picked.current) return
      const found = sections.flatMap((section) => {
        const element = document.getElementById(section.id)
        return element
          ? [
              {
                id: section.id,
                top: element.getBoundingClientRect().top + window.scrollY,
              },
            ]
          : []
      })
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight
      const points = activationPoints(
        found.map((section) => section.top),
        maxScroll
      )
      let next = found[0]?.id
      found.forEach((section, index) => {
        if (window.scrollY >= points[index] - 1) next = section.id
      })
      setCurrent(next)
    }

    const release = () => {
      if (!picked.current) return
      picked.current = null
      update()
    }

    update()
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    window.addEventListener("wheel", release, { passive: true })
    window.addEventListener("touchstart", release, { passive: true })
    window.addEventListener("keydown", release)
    return () => {
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
      window.removeEventListener("wheel", release)
      window.removeEventListener("touchstart", release)
      window.removeEventListener("keydown", release)
    }
  }, [sections])

  return (
    <nav
      aria-label="On this page"
      className="hidden lg:sticky lg:top-28 lg:flex lg:flex-col lg:gap-2 lg:self-start"
    >
      <span className="mb-1 text-xs font-medium text-muted-foreground">
        On this page
      </span>
      {sections.map((section) => (
        <a
          key={section.id}
          href={`#${section.id}`}
          aria-current={section.id === current ? "location" : undefined}
          onClick={() => {
            picked.current = section.id
            setCurrent(section.id)
          }}
          className={cn(
            "text-sm text-muted-foreground transition-colors hover:text-foreground",
            "aria-[current=location]:font-medium aria-[current=location]:text-foreground"
          )}
        >
          {section.label}
        </a>
      ))}
    </nav>
  )
}
