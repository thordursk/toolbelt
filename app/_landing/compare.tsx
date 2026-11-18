"use client"

import * as React from "react"
import { ChevronsLeftRightIcon } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * The toggle's columns: its two sides the same width, so the middle option's
 * centre is the toggle's, and so the divider's at its own middle
 */
const TOGGLE_GRID = "grid grid-cols-[1fr_auto_1fr]"

/** A toggle option's box, shared by the button and its full-colour copy */
const OPTION =
  "rounded-full px-3 py-1.5 text-center font-medium whitespace-nowrap sm:px-4"

/** The hint's wait once in view, its length, and how far it swings, in % */
const HINT = { delay: 400, duration: 1800, reach: 16 }

/** How long a side's button takes to slide the divider over */
const GLIDE = 550

/** How often a moving divider throws a sparkle, and how long one lives */
const SPARKLE = { every: 90, life: 900 }

type Sparkle = { id: number; x: number; y: number; size: number }

const easeInOut = (t: number) =>
  t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2

/** A four-point star */
function Star({ size }: { size: number }) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} fill="currentColor">
      <path d="M8 0c.5 4.2 3.8 7.5 8 8-4.2.5-7.5 3.8-8 8-.5-4.2-3.8-7.5-8-8 4.2-.5 7.5-3.8 8-8Z" />
    </svg>
  )
}

/**
 * Two pictures of the same thing, one over the other, split by a divider to
 * drag: `before` shows to its left, `after` to its right. A click moves the
 * divider there, and its handle takes the arrow keys. A toggle above it
 * slides the divider over to show only one side, or back to the middle; with
 * a `url`, the pictures sit in a browser window. The first time it comes into view,
 * the divider sways once either way, to hint that it moves. As it moves, it
 * wipes the `after` side clean: a sheen trails it there and sparkles drift
 * off it
 */
export function Compare({
  before,
  after,
  beforeLabel,
  afterLabel,
  url,
  className,
}: {
  before: React.ReactNode
  after: React.ReactNode
  beforeLabel: string
  afterLabel: string
  /** Draws the pictures in a browser window, at this address */
  url?: string
  /** The pictures' size */
  className?: string
}) {
  const [position, setPosition] = React.useState(50)
  const box = React.useRef<HTMLDivElement>(null)
  const dragging = React.useRef(false)
  // Held, so the line and its handle light up while dragged
  const [held, setHeld] = React.useState(false)
  // The divider's own animation, a sway or a glide; one at a time
  const frame = React.useRef(0)
  const showsOnly = position >= 99 ? "before" : position <= 1 ? "after" : null
  // Once the visitor moves the divider, the hint stops for good
  const touched = React.useRef(false)

  const [sparkles, setSparkles] = React.useState<Sparkle[]>([])
  const [moving, setMoving] = React.useState(false)
  const last = React.useRef({ position: 50, at: 0, id: 0 })
  const still = React.useRef(0)
  const calm = React.useRef(false)

  React.useEffect(() => {
    calm.current = matchMedia("(prefers-reduced-motion: reduce)").matches
  }, [])

  // A moving divider sheens and sparkles; a still one goes quiet
  React.useEffect(() => {
    const previous = last.current
    if (calm.current || Math.abs(position - previous.position) < 0.3) return
    previous.position = position
    setMoving(true)
    window.clearTimeout(still.current)
    still.current = window.setTimeout(() => setMoving(false), 260)
    const now = performance.now()
    if (now - previous.at < SPARKLE.every) return
    previous.at = now
    const sparkle = {
      id: (previous.id += 1),
      x: position,
      y: 6 + Math.random() * 88,
      size: 5 + Math.random() * 6,
    }
    setSparkles((current) => [...current, sparkle])
    window.setTimeout(
      () =>
        setSparkles((current) =>
          current.filter((item) => item.id !== sparkle.id)
        ),
      SPARKLE.life
    )
  }, [position])

  React.useEffect(() => () => window.clearTimeout(still.current), [])

  const stop = () => {
    touched.current = true
    cancelAnimationFrame(frame.current)
  }

  React.useEffect(() => {
    const node = box.current
    if (!node || calm.current) return
    let delay = 0

    const sway = () => {
      const start = performance.now()
      const tick = (now: number) => {
        if (touched.current) return
        const t = Math.min(1, (now - start) / HINT.duration)
        // Eased in and out, a swing to the left and one to the right, each
        // smaller as it settles back in the middle
        const eased = easeInOut(t)
        setPosition(
          50 - HINT.reach * Math.sin(eased * Math.PI * 2) * (1 - eased * 0.4)
        )
        if (t < 1) frame.current = requestAnimationFrame(tick)
      }
      frame.current = requestAnimationFrame(tick)
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || touched.current) return
        observer.disconnect()
        delay = window.setTimeout(sway, HINT.delay)
      },
      { threshold: 0.6 }
    )
    observer.observe(node)
    return () => {
      observer.disconnect()
      window.clearTimeout(delay)
      cancelAnimationFrame(frame.current)
    }
  }, [])

  /** Slides the divider to `target`, eased, so it wipes on the way */
  const glide = (target: number) => {
    stop()
    if (calm.current) return setPosition(target)
    const from = position
    // Timed from its first frame
    let start: number | undefined
    const tick = (now: number) => {
      start ??= now
      const t = Math.min(1, (now - start) / GLIDE)
      setPosition(from + (target - from) * easeInOut(t))
      if (t < 1) frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
  }

  const view = showsOnly ?? "both"

  // The toggle's highlight rides along with the divider: on "before" at 100,
  // "both" at 50 and "after" at 0, and between two of them in between
  const toggle = React.useRef<HTMLDivElement>(null)
  const [slots, setSlots] = React.useState<{ left: number; width: number }[]>(
    []
  )
  React.useLayoutEffect(() => {
    const group = toggle.current
    if (!group) return
    const measure = () =>
      setSlots(
        [...group.querySelectorAll<HTMLElement>("[role=radio]")].map(
          (option) => ({ left: option.offsetLeft, width: option.offsetWidth })
        )
      )
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(group)
    return () => observer.disconnect()
  }, [])
  const options = [
    ["before", beforeLabel],
    ["both", "Compare"],
    ["after", afterLabel],
  ] as const
  const along = (100 - position) / 50
  const from = Math.min(1, Math.floor(along))
  const share = along - from
  const highlight =
    slots.length === 3
      ? {
          left:
            slots[from].left +
            (slots[from + 1].left - slots[from].left) * share,
          width:
            slots[from].width +
            (slots[from + 1].width - slots[from].width) * share,
        }
      : null
  const show = (next: "before" | "both" | "after") =>
    glide(next === "before" ? 100 : next === "after" ? 0 : 50)

  const moveTo = (clientX: number) => {
    const rect = box.current?.getBoundingClientRect()
    if (!rect) return
    const share = ((clientX - rect.left) / rect.width) * 100
    setPosition(Math.min(100, Math.max(0, share)))
  }

  const onKeyDown = (event: React.KeyboardEvent) => {
    const step = event.shiftKey ? 20 : 5
    const next =
      event.key === "ArrowLeft"
        ? position - step
        : event.key === "ArrowRight"
          ? position + step
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? 100
              : null
    if (next === null) return
    event.preventDefault()
    stop()
    setPosition(Math.min(100, Math.max(0, next)))
  }

  const picture = (
    <div
      ref={box}
      className={cn(
        // Sideways drags move the divider; up and down still scroll the page
        "relative cursor-ew-resize touch-pan-y overflow-hidden select-none",
        className
      )}
      onPointerDown={(event) => {
        stop()
        dragging.current = true
        setHeld(true)
        event.currentTarget.setPointerCapture(event.pointerId)
        moveTo(event.clientX)
      }}
      onPointerMove={(event) => dragging.current && moveTo(event.clientX)}
      onPointerUp={() => {
        dragging.current = false
        setHeld(false)
      }}
      onPointerCancel={() => {
        dragging.current = false
        setHeld(false)
      }}
    >
      {/* `after` lies whole underneath and `before` is cut to the divider
          over it, so `after` can be live, a frame say, without being re-cut
          every frame */}
      <div className="absolute inset-0 isolate">{after}</div>
      <div
        aria-hidden="true"
        className="absolute inset-0 isolate"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        {before}
      </div>

      {/* The sheen a moving divider leaves on the clean side, a faint green */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-y-0 z-10 w-32 bg-linear-to-r from-emerald-300/15 to-transparent transition-opacity duration-300 dark:from-emerald-400/8",
          moving ? "opacity-100" : "opacity-0"
        )}
        style={{ left: `${position}%` }}
      />

      {/* Sparkles thrown off the divider, seen only on the clean side */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20"
        style={{ clipPath: `inset(0 0 0 ${position}%)` }}
      >
        {sparkles.map((sparkle) => (
          <span
            key={sparkle.id}
            className="absolute animate-sparkle text-foreground/60"
            style={{ left: `${sparkle.x}%`, top: `${sparkle.y}%` }}
          >
            <Star size={sparkle.size} />
          </span>
        ))}
      </div>

      <div
        className={cn(
          "pointer-events-none absolute inset-y-0 z-20 w-0.5 -translate-x-1/2 shadow-[0_0_8px_rgb(0_0_0/0.2)] transition-colors",
          held ? "bg-emerald-500" : "bg-foreground/25"
        )}
        style={{ left: `${position}%` }}
      >
        <div
          role="slider"
          tabIndex={0}
          aria-label={`${beforeLabel} and ${afterLabel}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(position)}
          aria-valuetext={`${Math.round(position)}% ${beforeLabel.toLowerCase()}`}
          onKeyDown={onKeyDown}
          className={cn(
            "pointer-events-auto absolute top-1/2 left-1/2 flex size-9 -translate-1/2 cursor-grab items-center justify-center rounded-full border bg-background shadow-lg transition-[scale,color,border-color,box-shadow] outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&_svg]:size-4",
            held
              ? "scale-110 cursor-grabbing border-emerald-500 text-emerald-500 ring-4 ring-emerald-500/20"
              : "text-foreground"
          )}
        >
          <ChevronsLeftRightIcon />
        </div>
      </div>
    </div>
  )

  return (
    <div className="flex flex-col items-center gap-6">
      <div
        ref={toggle}
        role="radiogroup"
        aria-label="Show"
        className={cn(
          "relative rounded-full border bg-muted/50 p-1 text-sm",
          TOGGLE_GRID
        )}
      >
        {highlight && (
          <span
            aria-hidden="true"
            className="absolute inset-y-1 rounded-full bg-background shadow-sm dark:bg-foreground/10"
            style={highlight}
          />
        )}
        {options.map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={view === value}
            onClick={() => show(value)}
            className={cn(
              OPTION,
              "relative text-muted-foreground transition-colors hover:text-foreground"
            )}
          >
            {label}
          </button>
        ))}
        {/* The labels again in full colour, laid over the muted ones and cut
            to the highlight, so a word lights up as the highlight crosses it */}
        {highlight && (
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-0 p-1 text-foreground",
              TOGGLE_GRID
            )}
            style={{
              clipPath: `inset(0 calc(100% - ${highlight.left + highlight.width}px) 0 ${highlight.left}px round 9999px)`,
            }}
          >
            {options.map(([value, label]) => (
              <span key={value} className={OPTION}>
                {label}
              </span>
            ))}
          </div>
        )}
      </div>

      {url ? (
        <div className="w-full overflow-hidden rounded-xl border bg-background">
          <div className="flex h-9 items-center gap-3 border-b px-4">
            {/* The window's buttons, in grey to keep the page quiet */}
            <div className="flex gap-2">
              <span className="size-2.5 rounded-full bg-muted-foreground/25" />
              <span className="size-2.5 rounded-full bg-muted-foreground/25" />
              <span className="size-2.5 rounded-full bg-muted-foreground/25" />
            </div>
            <span className="mx-auto flex h-6 w-full max-w-72 items-center justify-center rounded-md bg-background font-mono text-xs text-muted-foreground">
              {url}
            </span>
            <span className="w-14" />
          </div>
          {picture}
        </div>
      ) : (
        <div className="w-full">{picture}</div>
      )}
    </div>
  )
}
