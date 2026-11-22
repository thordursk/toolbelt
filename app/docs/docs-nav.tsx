"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

const READING_LINE_PX = 140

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

export function DocsNav({
  sections,
}: {
  sections: { id: string; label: string }[]
}) {
  const [current, setCurrent] = React.useState<string | undefined>(
    sections[0]?.id
  )
  const picked = React.useRef<string | null>(null)

  React.useEffect(() => {
    let layout: { ids: string[]; points: number[] } = { ids: [], points: [] }
    let frame = 0
    let stale = false

    const measure = () => {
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
      layout = {
        ids: found.map((section) => section.id),
        points: activationPoints(
          found.map((section) => section.top),
          maxScroll
        ),
      }
    }

    const update = () => {
      if (picked.current) return
      let next = layout.ids[0]
      layout.ids.forEach((id, index) => {
        if (window.scrollY >= layout.points[index] - 1) next = id
      })
      setCurrent(next)
    }

    const schedule = (remeasure: boolean) => {
      stale ||= remeasure
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        if (stale) {
          stale = false
          measure()
        }
        update()
      })
    }

    const onScroll = () => schedule(false)
    const onResize = () => schedule(true)

    const release = () => {
      if (!picked.current) return
      picked.current = null
      update()
    }

    measure()
    update()
    const observer = new ResizeObserver(onResize)
    observer.observe(document.body)
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onResize)
    window.addEventListener("wheel", release, { passive: true })
    window.addEventListener("touchstart", release, { passive: true })
    window.addEventListener("keydown", release)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onResize)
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
