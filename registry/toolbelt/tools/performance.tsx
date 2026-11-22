"use client"

import * as React from "react"
import { IconPlaceholder } from "@/components/icon-placeholder"

import { cn } from "@/lib/utils"
import { Button } from "@/registry/toolbelt/primitives/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/registry/toolbelt/primitives/collapsible"
import {
  rate,
  rateFps,
  resetPerfMonitor,
  THRESHOLDS,
  usePerfSnapshot,
  type Rating,
} from "@/registry/toolbelt/tools/perf-monitor"
import {
  ToolbeltInfo,
  ToolbeltTip,
  ToolbeltTool,
  type ToolDisplay,
} from "@/registry/toolbelt/toolbar/toolbelt"

/**
 * The Performance tool: how the page is running, live. The frame rate and a
 * chart of its last minute, then blocking time, React commits, Web Vitals,
 * the JS heap and DOM size, and the slowest interactions, commits and long
 * tasks. Measured in your browser on your
 * machine, so compare changes against each other rather than reading the
 * numbers as your users' experience.
 */

// shadcn themes have no warning or success colour, so these fall back to an
// amber and a green unless the project defines one
const WARNING = "bg-[var(--warning,oklch(0.77_0.16_70))]"
const SUCCESS = "bg-[var(--success,oklch(0.72_0.19_150))]"

// Only values that need attention are marked, with a dot; good ones stay plain
const RATING_DOT: Record<Rating, string | null> = {
  good: null,
  "needs-improvement": WARNING,
  poor: "bg-destructive",
}

const STATUS_DOT: Record<Rating, string> = {
  good: SUCCESS,
  "needs-improvement": WARNING,
  poor: "bg-destructive",
}

const RATING_ORDER: Rating[] = ["good", "needs-improvement", "poor"]
const worst = (...ratings: Rating[]) =>
  RATING_ORDER[
    Math.max(...ratings.map((rating) => RATING_ORDER.indexOf(rating)))
  ]

const ms = (value: number) => `${Math.round(value)} ms`
const seconds = (value: number) => `${(value / 1000).toFixed(2)} s`
const ago = (at: number) =>
  `${Math.max(0, Math.round((performance.now() - at) / 1000))}s ago`

const rateHeap = ({ usedMb, limitMb }: { usedMb: number; limitMb: number }) =>
  rate(usedMb / limitMb, THRESHOLDS.heap)

function Rated({
  rating,
  children,
}: {
  rating: Rating | null
  children: React.ReactNode
}) {
  const dot = rating && RATING_DOT[rating]
  return (
    <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
      {dot && (
        <span
          className={cn("size-1.5 shrink-0 rounded-full", dot)}
          title={rating}
        />
      )}
      {children}
    </span>
  )
}

/**
 * The bar's live readout: a status dot for how the page is running right now
 * (the worst of the frame rate, the last 10 s of blocking time and the commit
 * rate), then the frame rate. The rest is in the tool. It keeps one length
 * along the text, room for three digits, so the bar doesn't shift as the
 * number changes; a shorter number leaves that room on both sides, centred
 */
function PerformanceReadout() {
  const { fps, longTasks, commits } = usePerfSnapshot()
  const status =
    fps === null
      ? null
      : worst(
          rateFps(fps),
          rate(longTasks.blockingTime, THRESHOLDS.blockingTime),
          rate(commits.perSecond, THRESHOLDS.commitRate)
        )

  return (
    // The dot, its gap, three digits, a gap and "fps": 6ch and two gaps, at
    // least, should the text take more room down a side bar
    <span className="flex items-center justify-center gap-1.5 [min-inline-size:calc(6ch+0.75rem+0.375rem)]">
      {/* There before the first reading too, so nothing moves when it comes */}
      <span
        className={cn(
          "size-1.5 shrink-0 rounded-full",
          status ? STATUS_DOT[status] : "bg-muted-foreground/40"
        )}
        title={status ?? undefined}
      />
      <span>{fps ?? "–"}</span>
      fps
    </span>
  )
}

/**
 * A measurement as a row: its label, and its value at the end. `tip` says
 * what the label means, on hover
 */
function Metric({
  label,
  value,
  rating = null,
  tip,
}: {
  label: string
  value: React.ReactNode
  rating?: Rating | null
  tip: string
}) {
  return (
    <div className="flex h-7 items-center justify-between gap-3 text-xs">
      <ToolbeltTip content={tip} delay={400}>
        <span className="cursor-help truncate text-muted-foreground">
          {label}
        </span>
      </ToolbeltTip>
      <span className="shrink-0 text-foreground">
        <Rated rating={rating}>{value}</Rated>
      </span>
    </div>
  )
}

/**
 * Chart units across and down, and the room kept above the top grid line; the
 * SVG stretches, so its strokes don't scale
 */
const CHART = { width: 300, height: 56, headroom: 6 }

/** Common display refresh rates, for the chart's top */
const REFRESH_RATES = [60, 120, 144, 240]

/**
 * Frame rate over time as an area chart, in the manner of a browser's
 * performance monitor: newest at the right, unlabelled grid lines at half and full
 * display rate and every 10 samples, and the value under the pointer. `samples` are oldest first, one
 * per `interval` ms; the chart has room for `capacity` of them. It draws in
 * `currentColor`, the success green unless `className` sets another
 */
function FrameRateChart({
  samples,
  capacity = 60,
  interval = 1000,
  className,
}: {
  samples: number[]
  capacity?: number
  interval?: number
  className?: string
}) {
  const fill = `fps-${React.useId().replace(/[^\w-]/g, "")}`
  const [hovered, setHovered] = React.useState<number | null>(null)
  const shown = samples.slice(-capacity)
  // Up to the display rate the samples reach, so a 120 Hz screen fits
  const peak = Math.max(0, ...shown)
  const top = REFRESH_RATES.find((rate) => peak <= rate * 1.05) ?? peak
  const step = CHART.width / (capacity - 1)
  const offset = capacity - shown.length
  const x = (index: number) => (offset + index) * step
  const y = (value: number) =>
    CHART.height -
    (Math.min(value, top) / top) * (CHART.height - CHART.headroom)
  const points = shown.map((value, index) => `${x(index)},${y(value)}`)
  // Half and full rate: the line to stay above, and the one to reach
  const levels = [Math.round(top / 2), top]
  const columns = Array.from(
    { length: Math.floor((capacity - 1) / 10) },
    (_, index) => CHART.width - (index + 1) * 10 * step
  )
  const point = hovered === null ? null : shown[hovered]

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const slot = Math.round(
      ((event.clientX - box.left) / box.width) * (capacity - 1)
    )
    const index = slot - offset
    setHovered(index >= 0 && index < shown.length ? index : null)
  }

  return (
    <div
      role="img"
      aria-label={
        shown.length
          ? `Frame rate over the last ${Math.round((shown.length * interval) / 1000)} s, now ${shown.at(-1)} fps`
          : "Frame rate, measuring"
      }
      className={cn(
        "relative h-14 overflow-hidden rounded-md border bg-muted/30 text-[var(--success,oklch(0.72_0.19_150))]",
        className
      )}
      onPointerMove={onPointerMove}
      onPointerLeave={() => setHovered(null)}
    >
      <svg
        viewBox={`0 0 ${CHART.width} ${CHART.height}`}
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute inset-0 size-full"
      >
        <defs>
          <linearGradient id={fill} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.24" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        {columns.map((at) => (
          <line
            key={at}
            x1={at}
            x2={at}
            y1={0}
            y2={CHART.height}
            stroke="var(--border)"
            vectorEffect="non-scaling-stroke"
          />
        ))}
        {levels.map((level) => (
          <line
            key={level}
            x1={0}
            x2={CHART.width}
            y1={y(level)}
            y2={y(level)}
            stroke="var(--border)"
            strokeDasharray="2 3"
            vectorEffect="non-scaling-stroke"
          />
        ))}
        {shown.length > 1 && (
          <>
            <path
              d={`M${x(0)},${CHART.height}L${points.join("L")}L${x(shown.length - 1)},${CHART.height}Z`}
              fill={`url(#${fill})`}
            />
            <polyline
              points={points.join(" ")}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </>
        )}
      </svg>

      {shown.length < 2 && (
        <span className="absolute inset-0 flex items-center justify-center text-[0.625rem] text-muted-foreground">
          Measuring…
        </span>
      )}

      {point !== undefined && point !== null && hovered !== null && (
        <>
          <span
            className="pointer-events-none absolute inset-y-0 w-px bg-foreground/30"
            style={{ left: `${(x(hovered) / CHART.width) * 100}%` }}
          />
          <span
            className="pointer-events-none absolute size-2 -translate-1/2 rounded-full bg-current ring-2 ring-background"
            style={{
              left: `${(x(hovered) / CHART.width) * 100}%`,
              top: `${(y(point) / CHART.height) * 100}%`,
            }}
          />
          <span
            className={cn(
              "pointer-events-none absolute top-1 rounded-sm bg-foreground px-1.5 py-0.5 font-mono text-[0.625rem] whitespace-nowrap text-background tabular-nums",
              x(hovered) > CHART.width / 2 ? "-ml-2 -translate-x-full" : "ml-2"
            )}
            style={{ left: `${(x(hovered) / CHART.width) * 100}%` }}
          >
            {point} fps{" "}
            <span className="opacity-60">
              {hovered === shown.length - 1
                ? "now"
                : `${Math.round(((shown.length - 1 - hovered) * interval) / 1000)}s ago`}
            </span>
          </span>
        </>
      )}
    </div>
  )
}

// Every long task is over 50 ms, so none is good; past 200 ms it's poor
const rateLongTask = (duration: number): Rating =>
  duration >= 200 ? "poor" : "needs-improvement"

/** How many slow events the panel lists */
const SLOW_EVENTS_SHOWN = 3

/**
 * The slowest interactions, React commits and long tasks, in one list,
 * slowest first: what each was, and how long it took. Closed until opened,
 * with how many there are beside its title
 */
function SlowEvents() {
  const { slowInteractions, slowCommits, recentLongTasks } = usePerfSnapshot()
  const all = [
    ...slowInteractions.map((interaction) => ({
      key: `interaction-${interaction.id}`,
      what: interaction.name,
      detail: interaction.target,
      duration: interaction.duration,
      rating: rate(interaction.duration, THRESHOLDS.inp),
    })),
    ...slowCommits.map((commit) => ({
      key: `commit-${commit.at}`,
      what: "React commit",
      detail: ago(commit.at),
      duration: commit.duration,
      rating: rate(commit.duration, THRESHOLDS.commit),
    })),
    ...recentLongTasks.map((task) => ({
      key: `task-${task.at}`,
      what: "Long task",
      detail: ago(task.at),
      duration: task.duration,
      rating: rateLongTask(task.duration),
    })),
  ].sort((a, b) => b.duration - a.duration)
  const events = all.slice(0, SLOW_EVENTS_SHOWN)

  return (
    <Collapsible className="flex flex-col">
      <h3 className="flex h-7 items-center gap-1.5 text-xs font-medium">
        <CollapsibleTrigger className="group/trigger -ml-0.5 flex items-center gap-1 rounded-sm outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50">
          <IconPlaceholder
            lucide="ChevronRightIcon"
            tabler="IconChevronRight"
            hugeicons="ArrowRight01Icon"
            phosphor="CaretRightIcon"
            remixicon="RiArrowRightSLine"
            className="size-3.5 text-muted-foreground transition-transform group-data-panel-open/trigger:rotate-90 motion-reduce:transition-none"
          />
          Slow events
          {all.length > 0 && (
            <span className="font-normal text-muted-foreground tabular-nums">
              {all.length}
            </span>
          )}
        </CollapsibleTrigger>
        <ToolbeltInfo>
          <p>
            Interactions and React commits over 16 ms, and tasks over 50 ms,
            slowest first. To see which components rendered in a commit, record
            the same action in the React DevTools profiler.
          </p>
        </ToolbeltInfo>
      </h3>
      <CollapsibleContent>
        {events.length ? (
          events.map((event) => (
            <div
              key={event.key}
              className="flex h-7 min-w-0 items-center gap-3 text-xs"
            >
              <span className="shrink-0 text-muted-foreground">
                {event.what}
              </span>
              <span className="min-w-0 truncate text-muted-foreground/70">
                {event.detail}
              </span>
              <span className="ml-auto shrink-0 text-foreground">
                <Rated rating={event.rating}>{ms(event.duration)}</Rated>
              </span>
            </div>
          ))
        ) : (
          <p className="flex h-7 items-center text-xs text-muted-foreground/70">
            None yet
          </p>
        )}
      </CollapsibleContent>
    </Collapsible>
  )
}

/**
 * How the page is running, on one screen: the frame rate now and over the
 * last minute, then the few measurements worth watching while you work
 */
function PerformancePanel() {
  const {
    fps,
    minFps,
    fpsHistory,
    longTasks,
    heap,
    domNodes,
    commits,
    vitals,
  } = usePerfSnapshot()

  return (
    <div className="flex flex-col gap-3 p-3">
      <div className="flex items-center gap-2">
        <span className="text-lg font-medium">
          <Rated rating={fps === null ? null : rateFps(fps)}>
            {fps ?? "–"}
            <span className="text-xs font-normal text-muted-foreground">
              fps
            </span>
          </Rated>
        </span>
        {minFps !== null && (
          <span className="text-xs text-muted-foreground">lowest {minFps}</span>
        )}
        <div className="ml-auto flex items-center gap-1">
          <ToolbeltInfo>
            <p>
              Measured in this browser on this machine, which is likely faster
              than your users&apos;. Compare pages and changes against each
              other here.
            </p>
            <p>
              The chart and the lowest frame rate cover the last minute. The
              page around the Viewport tool&apos;s frame is measured, not the
              framed page.
            </p>
          </ToolbeltInfo>
          <ToolbeltTip content="Clear everything measured so far">
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="Reset"
              onClick={resetPerfMonitor}
            >
              <IconPlaceholder
                lucide="RotateCcwIcon"
                tabler="IconRotate"
                hugeicons="ReloadIcon"
                phosphor="ArrowCounterClockwiseIcon"
                remixicon="RiResetLeftLine"
              />
            </Button>
          </ToolbeltTip>
        </div>
      </div>

      <FrameRateChart samples={fpsHistory} />

      <div className="flex flex-col">
        <Metric
          label="Blocking time"
          value={ms(longTasks.blockingTime)}
          rating={rate(longTasks.blockingTime, THRESHOLDS.blockingTime)}
          tip="How long tasks kept the main thread from responding in the last 10 s, past their first 50 ms each"
        />
        {commits.available && (
          <Metric
            label="React commits"
            value={`${commits.perSecond}/s`}
            rating={rate(commits.perSecond, THRESHOLDS.commitRate)}
            tip="React applying a render to the page. While nothing changes on screen it should drop to 0. Using the toolbelt counts too"
          />
        )}
        <Metric
          label="INP"
          value={vitals.inp ? ms(vitals.inp.duration) : "–"}
          rating={vitals.inp ? rate(vitals.inp.duration, THRESHOLDS.inp) : null}
          tip="Interaction to Next Paint: the slowest response to input"
        />
        <Metric
          label="LCP"
          value={vitals.lcp === null ? "–" : seconds(vitals.lcp)}
          rating={vitals.lcp === null ? null : rate(vitals.lcp, THRESHOLDS.lcp)}
          tip="Largest Contentful Paint: the largest paint on load"
        />
        <Metric
          label="CLS"
          value={vitals.cls.toFixed(3)}
          rating={rate(vitals.cls, THRESHOLDS.cls)}
          tip="Cumulative Layout Shift: the worst burst of shifts"
        />
        {heap && (
          <Metric
            label="JS heap"
            value={`${Math.round(heap.usedMb)} MB`}
            rating={rateHeap(heap)}
            tip="Memory the page's JavaScript is using. Chromium only"
          />
        )}
        <Metric
          label="DOM nodes"
          value={domNodes.toLocaleString()}
          rating={rate(domNodes, THRESHOLDS.domNodes)}
          tip="Elements on the page, less the toolbelt's own"
        />
      </div>

      <SlowEvents />
    </div>
  )
}

/** The Performance tool for the toolbelt's bar */
function PerformanceTool({
  id = "performance",
  label = "Performance",
  icon = (
    <IconPlaceholder
      lucide="ActivityIcon"
      tabler="IconActivity"
      hugeicons="Activity01Icon"
      phosphor="PulseIcon"
      remixicon="RiPulseLine"
    />
  ),
  display = "window",
}: {
  id?: string
  label?: string
  icon?: React.ReactNode
  /** In a draggable window, or a popover off its button */
  display?: ToolDisplay
}) {
  return (
    <ToolbeltTool
      id={id}
      label={label}
      icon={icon}
      display={display}
      width={320}
      height={408}
    >
      <PerformancePanel />
    </ToolbeltTool>
  )
}

export { PerformanceTool, PerformancePanel, PerformanceReadout, FrameRateChart }
