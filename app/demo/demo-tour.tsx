"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { usePersistedState } from "@/registry/toolbelt/state/use-persisted-state"
import {
  TOOLBELT_FRAME_ATTRIBUTE,
  TOOLBELT_UI_ATTRIBUTE,
  useToggleShortcutLabel,
} from "@/registry/toolbelt/toolbar/toolbelt"
import { cn } from "@/lib/utils"

const ui = { [TOOLBELT_UI_ATTRIBUTE]: "" }

const tool = (label: string) =>
  `[data-slot=toolbelt-tool][aria-label="${label}"]`

type Step = {
  targets: string[]
  title: string
  body: (shortcut: string) => string
}

const STEPS: Step[] = [
  {
    targets: ["[data-slot=toolbelt-bar]"],
    title: "Every devtool, one bar",
    body: () =>
      "The toolbelt keeps your devtools in one place. Drag the grip to move it to any edge.",
  },
  {
    targets: ["[data-slot=toolbelt-readouts]"],
    title: "Live readouts",
    body: () =>
      "Numbers worth watching stay in the bar. Click one to open its tool.",
  },
  {
    targets: ["Performance", "Viewport", "Screenshot", "Tokens"].map(tool),
    title: "Built-in tools",
    body: () =>
      "Each opens in a window you can move. Viewport is framing this page right now: try a phone.",
  },
  {
    targets: [tool("Flags")],
    title: "Tools of your own",
    body: () =>
      "This app's feature flags are a tool too. Turn on Issue board, then open Issues.",
  },
  {
    targets: ["[data-slot=toolbelt-settings-trigger]"],
    title: "Make it yours",
    body: (shortcut) =>
      `Pick which tools show and in what order. Press ${shortcut} to hide the bar.`,
  },
]

type Box = { top: number; left: number; width: number; height: number }

const GAP = 12
const MARGIN = 12
const CARD_WIDTH = 288

function measure(targets: string[]): Box | null {
  const rects = targets
    .flatMap((selector) => [...document.querySelectorAll(selector)])
    .map((element) => element.getBoundingClientRect())
    .filter((rect) => rect.width > 0 && rect.height > 0)
  if (rects.length === 0) return null
  const top = Math.min(...rects.map((rect) => rect.top))
  const left = Math.min(...rects.map((rect) => rect.left))
  const bottom = Math.max(...rects.map((rect) => rect.bottom))
  const right = Math.max(...rects.map((rect) => rect.right))
  return { top, left, width: right - left, height: bottom - top }
}

const sameBox = (a: Box | null, b: Box | null) =>
  a === b ||
  (!!a &&
    !!b &&
    a.top === b.top &&
    a.left === b.left &&
    a.width === b.width &&
    a.height === b.height)

function useTargetBox(targets: string[] | null) {
  const [box, setBox] = React.useState<Box | null>(null)
  React.useEffect(() => {
    if (!targets) return
    let frame = 0
    const tick = () => {
      const next = measure(targets)
      setBox((previous) => (sameBox(previous, next) ? previous : next))
      frame = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(frame)
  }, [targets])
  return box
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), Math.max(min, max))

function cardStyle(box: Box | null, edge: string): React.CSSProperties {
  const width = Math.min(CARD_WIDTH, window.innerWidth - MARGIN * 2)
  if (!box) {
    return {
      width,
      left: (window.innerWidth - width) / 2,
      bottom: MARGIN * 6,
    }
  }
  const centerX = clamp(
    box.left + box.width / 2 - width / 2,
    MARGIN,
    window.innerWidth - width - MARGIN
  )
  const centerY = box.top + box.height / 2
  switch (edge) {
    case "top":
      return { width, left: centerX, top: box.top + box.height + GAP }
    case "left":
      return {
        width,
        left: box.left + box.width + GAP,
        top: centerY,
        translate: "0 -50%",
      }
    case "right":
      return {
        width,
        right: window.innerWidth - box.left + GAP,
        top: centerY,
        translate: "0 -50%",
      }
    default:
      return {
        width,
        left: centerX,
        bottom: window.innerHeight - box.top + GAP,
      }
  }
}

const inToolbeltFrame = () =>
  window.frameElement?.hasAttribute(TOOLBELT_FRAME_ATTRIBUTE) ?? false

export function DemoTour({
  step,
  onStep,
  onClose,
}: {
  step: number | null
  onStep: (step: number) => void
  onClose: () => void
}) {
  const shortcut = useToggleShortcutLabel()
  const current = step === null ? null : STEPS[step]
  const box = useTargetBox(current?.targets ?? null)
  const next = React.useRef<HTMLButtonElement>(null)

  React.useEffect(() => {
    if (step === null) return
    next.current?.focus({ preventScroll: true })
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [step, onClose])

  if (step === null || !current) return null

  const edge =
    document
      .querySelector("[data-slot=toolbelt-bar]")
      ?.getAttribute("data-position") ?? "bottom"
  const last = step === STEPS.length - 1

  return (
    <>
      {box && (
        <div
          aria-hidden="true"
          {...ui}
          className="pointer-events-none fixed z-[70] rounded-xl ring-2 ring-foreground/70 ring-offset-2 ring-offset-background transition-[top,left,width,height] duration-300 ease-out motion-reduce:transition-none"
          style={{
            top: box.top - 4,
            left: box.left - 4,
            width: box.width + 8,
            height: box.height + 8,
          }}
        />
      )}
      <div
        role="dialog"
        aria-labelledby="demo-tour-title"
        aria-describedby="demo-tour-body"
        {...ui}
        className="fixed z-[70] flex flex-col gap-3 rounded-xl border bg-popover p-4 text-sm text-popover-foreground shadow-lg transition-[top,left,right,bottom] duration-300 ease-out motion-reduce:transition-none"
        style={cardStyle(box, edge)}
      >
        <div className="flex flex-col gap-1">
          <span className="text-xs text-muted-foreground tabular-nums">
            {step + 1} of {STEPS.length}
          </span>
          <h2 id="demo-tour-title" className="font-medium">
            {current.title}
          </h2>
          <p id="demo-tour-body" className="text-pretty text-muted-foreground">
            {current.body(shortcut)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div aria-hidden="true" className="flex gap-1">
            {STEPS.map((item, index) => (
              <span
                key={item.title}
                className={cn(
                  "size-1.5 rounded-full transition-colors",
                  index === step ? "bg-foreground" : "bg-foreground/20"
                )}
              />
            ))}
          </div>
          <div className="ml-auto flex gap-1.5">
            {last ? null : (
              <Button variant="ghost" size="sm" onClick={onClose}>
                Skip
              </Button>
            )}
            {step > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onStep(step - 1)}
              >
                Back
              </Button>
            )}
            <Button
              ref={next}
              size="sm"
              onClick={() => (last ? onClose() : onStep(step + 1))}
            >
              {last ? "Done" : "Next"}
            </Button>
          </div>
        </div>
      </div>
    </>
  )
}

const START_DELAY_MS = 800

export function useDemoTour() {
  const [seen, setSeen] = usePersistedState("demo:tour-seen", false)
  const [step, setStep] = React.useState<number | null>(null)

  React.useEffect(() => {
    if (seen || inToolbeltFrame()) return
    const timeout = setTimeout(() => setStep(0), START_DELAY_MS)
    return () => clearTimeout(timeout)
  }, [seen])

  const close = React.useCallback(() => {
    setStep(null)
    setSeen(true)
  }, [setSeen])

  return {
    step,
    setStep,
    close,
    start: () => setStep(0),
  }
}
