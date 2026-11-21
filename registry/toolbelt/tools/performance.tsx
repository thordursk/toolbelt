"use client"

import * as React from "react"
import { ActivityIcon, RotateCcwIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  rate,
  rateFps,
  resetPerfMonitor,
  THRESHOLDS,
  usePerfSnapshot,
  type Rating,
} from "@/registry/toolbelt/lib/perf-monitor"
import {
  ToolbeltInfo,
  ToolbeltTip,
  ToolbeltTool,
  type ToolDisplay,
} from "@/registry/toolbelt/toolbar/toolbelt"

/**
 * The Performance tool: how the page is running, live. Frame rate, blocking
 * time, memory and DOM size; React commits; Web Vitals; and the slowest
 * interactions, commits and long tasks. Measured in your browser on your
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

function Section({
  title,
  info,
  children,
}: {
  title: string
  info?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="flex items-center gap-1.5 text-xs font-medium">
        {title}
        {info && <ToolbeltInfo>{info}</ToolbeltInfo>}
      </h3>
      {children}
    </section>
  )
}

function NoneYet({ children }: { children: React.ReactNode }) {
  return <p className="text-xs text-muted-foreground">{children}</p>
}

/**
 * A measurement as a row: its label, then its context and its value at the
 * end, where the values line up. `tip` explains the label on hover
 */
function Metric({
  label,
  value,
  rating = null,
  hint,
  tip,
}: {
  label: string
  value: React.ReactNode
  rating?: Rating | null
  hint?: React.ReactNode
  tip?: string
}) {
  return (
    <div className="flex h-8 min-w-0 items-center gap-3 border-t text-xs">
      {tip ? (
        <ToolbeltTip content={tip} delay={400}>
          <span className="shrink-0 text-muted-foreground underline decoration-muted-foreground/40 decoration-dotted underline-offset-2">
            {label}
          </span>
        </ToolbeltTip>
      ) : (
        <span className="shrink-0 text-muted-foreground">{label}</span>
      )}
      <span className="ml-auto min-w-0 truncate text-right text-muted-foreground/70">
        {hint}
      </span>
      <span className="shrink-0 text-foreground">
        <Rated rating={rating}>{value}</Rated>
      </span>
    </div>
  )
}

/**
 * Rows in as many columns as fit, so a label stays near its value rather
 * than across a wide window from it
 */
function MetricGrid({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(13rem,100%),1fr))] gap-x-6">
      {children}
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

function Overview() {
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
    <div className="flex flex-col gap-4">
      <Section
        title="Main thread"
        info={<p>Lowest, peak and ranges cover the last minute.</p>}
      >
        <FrameRateChart samples={fpsHistory} />
        <MetricGrid>
          <Metric
            label="Frame rate"
            value={fps === null ? "–" : `${fps} fps`}
            rating={fps === null ? null : rateFps(fps)}
            hint={minFps === null ? undefined : `lowest ${minFps} fps`}
          />
          <Metric
            label="Blocking time, 10 s"
            value={ms(longTasks.blockingTime)}
            rating={rate(longTasks.blockingTime, THRESHOLDS.blockingTime)}
            hint={`${longTasks.count} long ${longTasks.count === 1 ? "task" : "tasks"}`}
            tip="Time long tasks kept the main thread from responding, past their first 50 ms each"
          />
          <Metric
            label="JS heap"
            value={heap ? `${Math.round(heap.usedMb)} MB` : "n/a"}
            rating={heap ? rateHeap(heap) : null}
            hint={
              heap
                ? `${Math.round(heap.minMb)} to ${Math.round(heap.maxMb)} MB`
                : "Chromium only"
            }
          />
          <Metric
            label="DOM nodes"
            value={domNodes.toLocaleString()}
            rating={rate(domNodes, THRESHOLDS.domNodes)}
            tip="Elements on the page, less the toolbelt's own"
          />
        </MetricGrid>
      </Section>

      <Section
        title="React"
        info={
          <>
            <p>
              Commits are React applying a render to the page. While nothing
              changes on screen they should drop to 0 a second.
            </p>
            <p>
              The toolbelt renders in the same tree, so using it counts too.
            </p>
          </>
        }
      >
        {commits.available ? (
          <MetricGrid>
            <Metric
              label="Commits per second"
              value={commits.perSecond}
              rating={rate(commits.perSecond, THRESHOLDS.commitRate)}
              hint={`peak ${commits.maxPerSecond}`}
            />
            <Metric
              label="Slowest commit"
              value={commits.slowest === null ? "–" : ms(commits.slowest)}
              rating={
                commits.slowest === null
                  ? null
                  : rate(commits.slowest, THRESHOLDS.commit)
              }
              hint={`${commits.total.toLocaleString()} in total`}
            />
          </MetricGrid>
        ) : (
          <NoneYet>
            No React DevTools hook on this page. It&apos;s there in development,
            or with the React DevTools extension.
          </NoneYet>
        )}
      </Section>

      <Section title="Web Vitals">
        <MetricGrid>
          <Metric
            label="LCP"
            value={vitals.lcp === null ? "–" : seconds(vitals.lcp)}
            rating={
              vitals.lcp === null ? null : rate(vitals.lcp, THRESHOLDS.lcp)
            }
            tip="Largest Contentful Paint: the largest paint on load"
          />
          <Metric
            label="INP"
            value={vitals.inp ? ms(vitals.inp.duration) : "–"}
            rating={
              vitals.inp ? rate(vitals.inp.duration, THRESHOLDS.inp) : null
            }
            hint={
              vitals.inp
                ? vitals.inp.target
                : `${vitals.interactions} interactions`
            }
            tip="Interaction to Next Paint: the slowest response to input"
          />
          <Metric
            label="CLS"
            value={vitals.cls.toFixed(3)}
            rating={rate(vitals.cls, THRESHOLDS.cls)}
            tip="Cumulative Layout Shift: the worst burst of shifts"
          />
        </MetricGrid>
      </Section>
    </div>
  )
}

/** A compact table: the first column reads as text, the rest as numbers */
function EventTable({
  head,
  children,
}: {
  head: string[]
  children: React.ReactNode
}) {
  return (
    <Table className="text-xs">
      <TableHeader>
        <TableRow>
          {head.map((cell, index) => (
            <TableHead
              key={cell}
              className={cn("h-7 text-[0.625rem]", index > 0 && "text-right")}
            >
              {cell}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody className="font-mono tabular-nums">{children}</TableBody>
    </Table>
  )
}

function NumberCell({ children }: { children: React.ReactNode }) {
  return <TableCell className="py-1 text-right">{children}</TableCell>
}

function SlowEvents() {
  const { slowInteractions, slowCommits, recentLongTasks, commits } =
    usePerfSnapshot()

  return (
    <div className="flex flex-col gap-4">
      <Section title="Slowest interactions">
        {slowInteractions.length ? (
          <EventTable head={["Target", "Event", "Page", "Duration"]}>
            {slowInteractions.map((interaction) => (
              <TableRow key={interaction.id}>
                <TableCell className="max-w-40 truncate py-1 font-sans">
                  {interaction.target}
                </TableCell>
                <NumberCell>{interaction.name}</NumberCell>
                <NumberCell>{interaction.page}</NumberCell>
                <NumberCell>
                  <Rated rating={rate(interaction.duration, THRESHOLDS.inp)}>
                    {ms(interaction.duration)}
                  </Rated>
                </NumberCell>
              </TableRow>
            ))}
          </EventTable>
        ) : (
          <NoneYet>None over 16 ms yet.</NoneYet>
        )}
      </Section>

      {commits.available && (
        <Section
          title="Slow React commits"
          info={
            <p>
              To see which components rendered, record the same action in the
              React DevTools profiler.
            </p>
          }
        >
          {slowCommits.length ? (
            <EventTable head={["When", "Page", "Duration"]}>
              {slowCommits.map((commit) => (
                <TableRow key={commit.at}>
                  <TableCell className="py-1">{ago(commit.at)}</TableCell>
                  <NumberCell>{commit.page}</NumberCell>
                  <NumberCell>
                    <Rated rating={rate(commit.duration, THRESHOLDS.commit)}>
                      {ms(commit.duration)}
                    </Rated>
                  </NumberCell>
                </TableRow>
              ))}
            </EventTable>
          ) : (
            <NoneYet>None over 16 ms yet.</NoneYet>
          )}
        </Section>
      )}

      <Section title="Recent long tasks">
        {recentLongTasks.length ? (
          <EventTable head={["When", "Page", "Duration"]}>
            {recentLongTasks.map((task) => (
              <TableRow key={task.at}>
                <TableCell className="py-1">{ago(task.at)}</TableCell>
                <NumberCell>{task.page}</NumberCell>
                <NumberCell>
                  <Rated
                    rating={task.duration >= 200 ? "poor" : "needs-improvement"}
                  >
                    {ms(task.duration)}
                  </Rated>
                </NumberCell>
              </TableRow>
            ))}
          </EventTable>
        ) : (
          <NoneYet>None yet.</NoneYet>
        )}
      </Section>
    </div>
  )
}

/**
 * The measurements in two tabs, with a reset. The tabs stay put and each
 * tab's body scrolls on its own
 */
function PerformancePanel() {
  return (
    <Tabs defaultValue="overview" className="min-h-0 flex-1 gap-0">
      {/* The list fills the header, so the active tab's line sits on its border */}
      <div className="@container/header flex h-10 shrink-0 items-center justify-between gap-2 border-b px-3">
        <TabsList variant="line" className="h-full!">
          <TabsTrigger value="overview" className="text-xs">
            Overview
          </TabsTrigger>
          <TabsTrigger value="events" className="text-xs">
            Slow events
          </TabsTrigger>
        </TabsList>
        <div className="flex items-center gap-1.5">
          <ToolbeltInfo>
            <p>
              Measured in this browser on this machine, which is likely faster
              than your users&apos;. Compare pages and changes against each
              other here.
            </p>
            <p>
              The page around the Viewport tool&apos;s frame is measured, not
              the framed page.
            </p>
          </ToolbeltInfo>
          <ToolbeltTip content="Clear everything measured so far">
            {/* Just the icon in the narrowest window, where the label
                would push past its edge */}
            <Button
              variant="ghost"
              size="xs"
              onClick={resetPerfMonitor}
              className="@max-[16rem]/header:px-1.5"
            >
              <RotateCcwIcon data-icon="inline-start" />
              <span className="@max-[16rem]/header:sr-only">Reset</span>
            </Button>
          </ToolbeltTip>
        </div>
      </div>
      <TabsContent value="overview" className="flex min-h-0 flex-col">
        <ScrollArea className="min-h-0 flex-1">
          <div className="p-3">
            <Overview />
          </div>
        </ScrollArea>
      </TabsContent>
      <TabsContent value="events" className="flex min-h-0 flex-col">
        <ScrollArea className="min-h-0 flex-1">
          <div className="p-3">
            <SlowEvents />
          </div>
        </ScrollArea>
      </TabsContent>
    </Tabs>
  )
}

/** The Performance tool for the toolbelt's bar */
function PerformanceTool({
  id = "performance",
  label = "Performance",
  icon = <ActivityIcon />,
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
      width={520}
      height={480}
    >
      <PerformancePanel />
    </ToolbeltTool>
  )
}

export { PerformanceTool, PerformancePanel, PerformanceReadout, FrameRateChart }
