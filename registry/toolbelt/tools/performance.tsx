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
 * rate), then the frame rate, React commits per second, and the JS heap
 */
function PerformanceReadout() {
  const { fps, longTasks, heap, commits } = usePerfSnapshot()
  const status =
    fps === null
      ? null
      : worst(
          rateFps(fps),
          rate(longTasks.blockingTime, THRESHOLDS.blockingTime),
          rate(commits.perSecond, THRESHOLDS.commitRate)
        )

  return (
    <span className="flex items-center gap-3">
      <span className="flex items-center gap-1.5">
        {status && (
          <span
            className={cn("size-1.5 rounded-full", STATUS_DOT[status])}
            title={status}
          />
        )}
        {fps ?? "–"} fps
      </span>
      {commits.available && (
        <Rated rating={rate(commits.perSecond, THRESHOLDS.commitRate)}>
          {commits.perSecond}/s
        </Rated>
      )}
      {heap && (
        <Rated rating={rateHeap(heap)}>{Math.round(heap.usedMb)} MB</Rated>
      )}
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

/** A measurement in a tile; `tip` explains the label on hover */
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
    <div className="flex min-w-0 flex-col gap-1 rounded-md border p-2">
      {tip ? (
        <ToolbeltTip content={tip} delay={400}>
          <span className="w-fit truncate text-[0.625rem] text-muted-foreground underline decoration-dotted underline-offset-2">
            {label}
          </span>
        </ToolbeltTip>
      ) : (
        <span className="truncate text-[0.625rem] text-muted-foreground">
          {label}
        </span>
      )}
      <span className="text-sm">
        <Rated rating={rating}>{value}</Rated>
      </span>
      {hint && (
        <span className="truncate text-[0.625rem] text-muted-foreground">
          {hint}
        </span>
      )}
    </div>
  )
}

function MetricGrid({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-2">
      {children}
    </div>
  )
}

function Overview() {
  const { fps, minFps, longTasks, heap, domNodes, commits, vitals } =
    usePerfSnapshot()

  return (
    <div className="flex flex-col gap-4">
      <Section
        title="Main thread"
        info={<p>Lowest, peak and ranges cover the last minute.</p>}
      >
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
              hint={`peak ${commits.maxPerSecond} per second`}
            />
            <Metric
              label="Slowest commit"
              value={commits.slowest === null ? "–" : ms(commits.slowest)}
              rating={
                commits.slowest === null
                  ? null
                  : rate(commits.slowest, THRESHOLDS.commit)
              }
              hint={`${commits.total.toLocaleString()} commits in total`}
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

/** The measurements in two tabs, with a reset */
function PerformancePanel() {
  return (
    <Tabs defaultValue="overview" className="gap-0">
      <div className="flex items-center justify-between gap-2 border-b px-3 py-2">
        <TabsList className="h-7">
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
            <Button variant="ghost" size="xs" onClick={resetPerfMonitor}>
              <RotateCcwIcon data-icon="inline-start" />
              Reset
            </Button>
          </ToolbeltTip>
        </div>
      </div>
      <div className="p-3">
        <TabsContent value="overview">
          <Overview />
        </TabsContent>
        <TabsContent value="events">
          <SlowEvents />
        </TabsContent>
      </div>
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

export { PerformanceTool, PerformancePanel, PerformanceReadout }
