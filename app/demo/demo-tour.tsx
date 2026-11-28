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

const all = (selector: string) => [...document.querySelectorAll(selector)]

const shown = (element: Element) => {
  const rect = element.getBoundingClientRect()
  return rect.width > 0 && rect.height > 0
}

const visible = (selector: string) => () => all(selector).filter(shown)

const tools =
  (...labels: string[]) =>
  () => {
    const buttons = labels.flatMap((label) =>
      all(`[data-slot=toolbelt-tool][aria-label="${label}"]`)
    )
    const onBar = buttons.filter(shown)
    const inMore =
      onBar.length < buttons.length
        ? all("[data-slot=toolbelt-more]").filter(shown)
        : []
    return [...onBar, ...inMore]
  }

type Step = {
  find: () => Element[]
  title: string
  body: (shortcut: string) => string
}

const STEPS: Step[] = [
  {
    find: visible("[data-slot=toolbelt-bar]"),
    title: "Every devtool, one bar",
    body: () =>
      "The toolbelt keeps your devtools in one place, docked to whichever edge of the page suits you.",
  },
  {
    find: visible("[data-slot=toolbelt-readouts]"),
    title: "Live readouts",
    body: () =>
      "Numbers worth watching stay in the bar, each one a shortcut to its tool.",
  },
  {
    find: tools("Performance", "Viewport", "Screenshot", "Tokens"),
    title: "Built-in tools",
    body: () =>
      "Performance, Viewport, Screenshot and Design tokens, each in a window of its own. Viewport is what frames this page.",
  },
  {
    find: tools("Flags"),
    title: "Tools of your own",
    body: () =>
      "This app's feature flags are a tool too. Anything your app needs can live in the bar.",
  },
  {
    find: visible("[data-slot=toolbelt-settings-trigger]"),
    title: "Make it yours",
    body: (shortcut) =>
      `Which tools show, and in what order, is up to you. ${shortcut} hides and shows the bar.`,
  },
]

type Box = { top: number; left: number; width: number; height: number }

const GAP = 12
const MARGIN = 12
const CARD_WIDTH = 288

function boxOf(elements: Element[]): Box | null {
  if (elements.length === 0) return null
  const rects = elements.map((element) => element.getBoundingClientRect())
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

function useStepBoxes(active: boolean) {
  const [boxes, setBoxes] = React.useState<(Box | null)[] | null>(null)
  React.useEffect(() => {
    if (!active) return
    let frame = 0
    const tick = () => {
      const next = STEPS.map((step) => boxOf(step.find()))
      setBoxes((previous) =>
        previous && next.every((box, index) => sameBox(box, previous[index]))
          ? previous
          : next
      )
      frame = requestAnimationFrame(tick)
    }
    tick()
    return () => {
      cancelAnimationFrame(frame)
      setBoxes(null)
    }
  }, [active])
  return boxes
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), Math.max(min, max))

function cardStyle(
  box: Box,
  edge: string,
  height: number
): React.CSSProperties {
  const width = Math.min(CARD_WIDTH, window.innerWidth - MARGIN * 2)
  const left = clamp(
    box.left + box.width / 2 - width / 2,
    MARGIN,
    window.innerWidth - width - MARGIN
  )
  const top = clamp(
    box.top + box.height / 2 - height / 2,
    MARGIN,
    window.innerHeight - height - MARGIN
  )
  switch (edge) {
    case "top":
      return { width, left, top: box.top + box.height + GAP }
    case "left":
      return { width, left: box.left + box.width + GAP, top }
    case "right":
      return { width, right: window.innerWidth - box.left + GAP, top }
    default:
      return { width, left, bottom: window.innerHeight - box.top + GAP }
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
  const boxes = useStepBoxes(step !== null)
  const next = React.useRef<HTMLButtonElement>(null)
  const [cardHeight, setCardHeight] = React.useState(0)
  const card = React.useCallback((element: HTMLDivElement | null) => {
    if (!element) return
    const observer = new ResizeObserver(() =>
      setCardHeight(element.offsetHeight)
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  const available = React.useMemo(
    () =>
      boxes ? STEPS.flatMap((_, index) => (boxes[index] ? [index] : [])) : [],
    [boxes]
  )
  const box = step === null || !boxes ? null : boxes[step]

  React.useEffect(() => {
    if (step === null || box || available.length === 0) return
    onStep(
      available.find((index) => index > step) ?? available[available.length - 1]
    )
  }, [step, box, available, onStep])

  React.useEffect(() => {
    if (step === null) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [step, onClose])

  const shownStep = step !== null && box !== null

  React.useEffect(() => {
    if (shownStep) next.current?.focus({ preventScroll: true })
  }, [shownStep, step])

  if (step === null || !box) return null

  const current = STEPS[step]
  const position = available.indexOf(step)
  const last = position === available.length - 1
  const edge =
    document
      .querySelector("[data-slot=toolbelt-bar]")
      ?.getAttribute("data-position") ?? "bottom"

  return (
    <>
      <div
        aria-hidden="true"
        {...ui}
        className="pointer-events-none fixed inset-0 z-50 bg-black/50 transition-opacity duration-300 ease-out motion-reduce:transition-none starting:opacity-0"
      />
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
      <div
        ref={card}
        role="dialog"
        aria-labelledby="demo-tour-title"
        aria-describedby="demo-tour-body"
        {...ui}
        className="fixed z-[70] flex flex-col gap-3 rounded-xl border bg-popover p-4 text-sm text-popover-foreground shadow-lg transition-[top,left,right,bottom] duration-300 ease-out motion-reduce:transition-none"
        style={cardStyle(box, edge, cardHeight)}
      >
        <div className="flex flex-col gap-1">
          <span className="text-xs text-muted-foreground tabular-nums">
            {position + 1} of {available.length}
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
            {available.map((index) => (
              <span
                key={STEPS[index].title}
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
            {position > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onStep(available[position - 1])}
              >
                Back
              </Button>
            )}
            <Button
              ref={next}
              size="sm"
              onClick={() =>
                last ? onClose() : onStep(available[position + 1])
              }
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
