"use client"

import * as React from "react"

import { isToolbeltUi } from "@/registry/toolbelt/toolbar/toolbelt"

/**
 * Runtime performance monitor behind the Performance tool: frame rate,
 * main-thread long tasks, memory, DOM size, React commits and Web Vitals.
 *
 * Observers run only while something subscribes (the bar's readout, or the
 * tool's window), and the snapshot is rebuilt once a second rather than per
 * event, so the monitor never re-renders the page at frame rate.
 *
 * React commits come from React's DevTools hook rather than a `<Profiler>`,
 * so the app needs no code for this. In development the hook is there even
 * without the extension, since React Refresh installs it, and React keeps each
 * commit's render time on the root fiber. The toolbelt renders inside the
 * app's own React tree, so its renders count too, except the one each
 * snapshot causes, which the monitor leaves out.
 */

export type Rating = "good" | "needs-improvement" | "poor"

/** [good up to, needs improvement up to]; anything above is poor */
type Thresholds = [number, number]

export const THRESHOLDS = {
  // web.dev's Core Web Vitals thresholds
  lcp: [2500, 4000],
  cls: [0.1, 0.25],
  inp: [200, 500],
  // Total blocking time over the last 10 s, Lighthouse's TBT bands
  blockingTime: [200, 600],
  // A commit over one frame's budget drops a frame
  commit: [16, 50],
  // An idle page commits nothing, so a steady rate while nothing changes is
  // re-renders something is causing; animations and typing earn a few
  commitRate: [10, 30],
  // Lighthouse warns from 800 DOM nodes and fails from 1,400
  domNodes: [800, 1400],
  // Share of the heap limit in use. A heap that keeps climbing is a leak
  heap: [0.5, 0.8],
} satisfies Record<string, Thresholds>

export const rate = (
  value: number,
  [good, needsImprovement]: Thresholds
): Rating =>
  value <= good
    ? "good"
    : value <= needsImprovement
      ? "needs-improvement"
      : "poor"

/** Higher is better, so the scale is inverted */
export const rateFps = (fps: number): Rating =>
  fps >= 55 ? "good" : fps >= 30 ? "needs-improvement" : "poor"

export type LongTask = { at: number; duration: number; page: string }
export type SlowCommit = { at: number; duration: number; page: string }
export type Interaction = {
  id: number
  at: number
  name: string
  target: string
  duration: number
  page: string
}

export type PerfSnapshot = {
  fps: number | null
  /** Lowest one-second frame rate over the last minute */
  minFps: number | null
  /** The one-second frame rates over the last minute, oldest first */
  fpsHistory: number[]
  /** Long tasks (50 ms and over) in the last 10 s */
  longTasks: { count: number; blockingTime: number }
  heap: { usedMb: number; minMb: number; maxMb: number; limitMb: number } | null
  /** The page's elements, less the toolbelt's own */
  domNodes: number
  commits: {
    /** False when React's DevTools hook is missing, so commits can't be seen */
    available: boolean
    perSecond: number
    maxPerSecond: number
    total: number
    slowest: number | null
  }
  vitals: {
    lcp: number | null
    cls: number
    inp: Interaction | null
    interactions: number
  }
  recentLongTasks: LongTask[]
  slowCommits: SlowCommit[]
  slowInteractions: Interaction[]
}

// Entry fields the DOM typings don't have yet
type LayoutShift = PerformanceEntry & {
  value: number
  hadRecentInput: boolean
}
type EventTiming = PerformanceEntry & {
  interactionId?: number
  target?: Node | null
}
type ChromeMemory = { usedJSHeapSize: number; jsHeapSizeLimit: number }

const MINUTE = 60_000
const LONG_TASK_WINDOW = 10_000
const MAX_LISTED = 10

const memory = () =>
  (performance as Performance & { memory?: ChromeMemory }).memory

/** Where something happened: the page's path, as there are no screen names */
const currentPage = () => location.pathname

const createState = () => ({
  frames: 0,
  frameWindowStart: 0,
  fpsSamples: [] as { at: number; value: number }[],
  heapSamples: [] as { at: number; value: number }[],
  commitTimes: [] as number[],
  commitRates: [] as { at: number; value: number }[],
  commitTotal: 0,
  slowestCommit: null as number | null,
  slowCommits: [] as SlowCommit[],
  longTasks: [] as LongTask[],
  lcp: null as number | null,
  cls: 0,
  clsSession: { value: 0, firstAt: 0, lastAt: 0 },
  interactions: [] as Interaction[],
})

let state = createState()
let running = false
let commitsAvailable = false
// Set while the page commits the snapshot just emitted, which isn't the app's
let emitting = false
let listeners: (() => void)[] = []
const EMPTY: PerfSnapshot = {
  fps: null,
  minFps: null,
  fpsHistory: [],
  longTasks: { count: 0, blockingTime: 0 },
  heap: null,
  domNodes: 0,
  commits: {
    available: false,
    perSecond: 0,
    maxPerSecond: 0,
    total: 0,
    slowest: null,
  },
  vitals: { lcp: null, cls: 0, inp: null, interactions: 0 },
  recentLongTasks: [],
  slowCommits: [],
  slowInteractions: [],
}
let snapshot = EMPTY
let stopMonitor: (() => void) | null = null

const keepLast = <T>(list: T[], max: number) =>
  list.length > max ? list.slice(-max) : list
const pruneBefore = <T extends { at: number }>(list: T[], since: number) =>
  list.filter((item) => item.at >= since)

/** Elements on the page, less those in the toolbelt's own UI */
function countDomNodes() {
  let toolbelt = 0
  for (const root of document.querySelectorAll("[data-toolbelt-ui]")) {
    // Outermost only, so nested marks aren't counted twice
    if (root.parentElement && isToolbeltUi(root.parentElement)) continue
    toolbelt += root.getElementsByTagName("*").length + 1
  }
  return document.getElementsByTagName("*").length - toolbelt
}

function buildSnapshot(): PerfSnapshot {
  const now = performance.now()
  const recentTasks = state.longTasks.filter(
    (task) => task.at >= now - LONG_TASK_WINDOW
  )
  const fpsValues = state.fpsSamples.map((sample) => sample.value)
  const heapValues = state.heapSamples.map((sample) => sample.value)
  const heapLimit = memory()?.jsHeapSizeLimit

  // INP is the worst interaction, less one per 50 interactions so a single
  // outlier on a long session doesn't define it (the web-vitals approximation)
  const byDuration = [...state.interactions].sort(
    (a, b) => b.duration - a.duration
  )
  const inp =
    byDuration[
      Math.min(byDuration.length - 1, Math.floor(byDuration.length / 50))
    ]

  return {
    fps: fpsValues.at(-1) ?? null,
    minFps: fpsValues.length ? Math.min(...fpsValues) : null,
    fpsHistory: fpsValues,
    longTasks: {
      count: recentTasks.length,
      blockingTime: recentTasks.reduce(
        (sum, task) => sum + Math.max(0, task.duration - 50),
        0
      ),
    },
    heap:
      heapLimit && heapValues.length
        ? {
            usedMb: heapValues[heapValues.length - 1],
            minMb: Math.min(...heapValues),
            maxMb: Math.max(...heapValues),
            limitMb: heapLimit / 1048576,
          }
        : null,
    domNodes: countDomNodes(),
    commits: {
      available: commitsAvailable,
      perSecond: state.commitRates.at(-1)?.value ?? 0,
      maxPerSecond: Math.max(
        0,
        ...state.commitRates.map((sample) => sample.value)
      ),
      total: state.commitTotal,
      slowest: state.slowestCommit,
    },
    vitals: {
      lcp: state.lcp,
      cls: state.cls,
      inp: inp ?? null,
      interactions: state.interactions.length,
    },
    recentLongTasks: [...state.longTasks].reverse().slice(0, MAX_LISTED),
    slowCommits: [...state.slowCommits].reverse(),
    slowInteractions: byDuration.slice(0, MAX_LISTED),
  }
}

const emit = () => {
  snapshot = buildSnapshot()
  // React commits the subscribers' update before the next task, so commits
  // until then are the snapshot's own
  emitting = true
  setTimeout(() => {
    emitting = false
  })
  listeners.forEach((listener) => listener())
}

// The parts of React's DevTools hook and fiber root read here
type FiberRoot = { current: { actualDuration?: number } }
type DevtoolsHook = {
  onCommitFiberRoot?: (
    rendererId: number,
    root: FiberRoot,
    ...rest: unknown[]
  ) => void
}

const recordCommit = (root: FiberRoot) => {
  if (!running || emitting) return
  const now = performance.now()
  state.commitTimes.push(now)
  state.commitTotal += 1
  const duration = root.current.actualDuration
  if (duration === undefined) return
  state.slowestCommit = Math.max(state.slowestCommit ?? 0, duration)
  if (duration > THRESHOLDS.commit[0]) {
    state.slowCommits = keepLast(
      [...state.slowCommits, { at: now, duration, page: currentPage() }],
      MAX_LISTED
    )
  }
}

/** Wraps the hook's commit callback once; it stays in place, idle while not running */
const hookCommits = () => {
  if (commitsAvailable) return
  const hook = (
    window as Window & { __REACT_DEVTOOLS_GLOBAL_HOOK__?: DevtoolsHook }
  ).__REACT_DEVTOOLS_GLOBAL_HOOK__
  const original = hook?.onCommitFiberRoot
  if (!hook || !original) return
  hook.onCommitFiberRoot = function (rendererId, root, ...rest) {
    recordCommit(root)
    return original.call(this, rendererId, root, ...rest)
  }
  commitsAvailable = true
}

/** A short, readable name for an interaction's target element */
const describeTarget = (target: Node | null | undefined) => {
  if (!(target instanceof Element)) return "(element since removed)"
  // A click lands on whatever is under it, often an icon's <path>: name the
  // control it belongs to instead
  const node =
    target.closest("button, a, input, select, textarea, label, [role]") ??
    target
  const tag = node.tagName.toLowerCase()
  const label = (node.getAttribute("aria-label") ?? node.textContent ?? "")
    .trim()
    .slice(0, 40)
  if (label) return `${tag} "${label}"`
  return node.id ? `${tag}#${node.id}` : tag
}

const recordLayoutShift = (entry: LayoutShift) => {
  if (entry.hadRecentInput) return
  // CLS is the largest burst of shifts: a session ends after a 1 s gap or 5 s
  const session = state.clsSession
  if (
    session.value > 0 &&
    entry.startTime - session.lastAt < 1000 &&
    entry.startTime - session.firstAt < 5000
  ) {
    session.value += entry.value
    session.lastAt = entry.startTime
  } else {
    state.clsSession = {
      value: entry.value,
      firstAt: entry.startTime,
      lastAt: entry.startTime,
    }
  }
  state.cls = Math.max(state.cls, state.clsSession.value)
}

const recordEvent = (entry: EventTiming) => {
  if (!entry.interactionId) return
  // The toolbelt's own UI isn't the app's to measure
  if (entry.target && isToolbeltUi(entry.target)) return
  // An interaction dispatches several events (pointerdown, pointerup, click);
  // its duration, and the name it's listed under, are the longest one's
  const existing = state.interactions.find(
    (interaction) => interaction.id === entry.interactionId
  )
  if (existing) {
    if (entry.duration > existing.duration) {
      existing.duration = entry.duration
      existing.name = entry.name
    }
    return
  }
  state.interactions = keepLast(
    [
      ...state.interactions,
      {
        id: entry.interactionId,
        at: entry.startTime,
        name: entry.name,
        target: describeTarget(entry.target),
        duration: entry.duration,
        page: currentPage(),
      },
    ],
    500
  )
}

const observe = <T extends PerformanceEntry>(
  type: string,
  onEntry: (entry: T) => void,
  options: PerformanceObserverInit = {}
) => {
  if (!PerformanceObserver.supportedEntryTypes?.includes(type)) return null
  const observer = new PerformanceObserver((list) =>
    list.getEntries().forEach((entry) => onEntry(entry as T))
  )
  observer.observe({ type, buffered: true, ...options })
  return observer
}

const start = () => {
  running = true
  hookCommits()
  state.frames = 0
  state.frameWindowStart = performance.now()

  let frameRequest = requestAnimationFrame(function countFrame() {
    state.frames += 1
    frameRequest = requestAnimationFrame(countFrame)
  })

  const tick = setInterval(() => {
    const now = performance.now()
    const heap = memory()

    // A hidden tab doesn't paint, so its frame rate says nothing
    if (!document.hidden) {
      const fps = Math.round(
        (state.frames * 1000) / (now - state.frameWindowStart)
      )
      state.fpsSamples = pruneBefore(
        [...state.fpsSamples, { at: now, value: fps }],
        now - MINUTE
      )
    }
    state.frames = 0
    state.frameWindowStart = now

    if (heap) {
      state.heapSamples = pruneBefore(
        [
          ...state.heapSamples,
          { at: now, value: heap.usedJSHeapSize / 1048576 },
        ],
        now - MINUTE
      )
    }

    const commitsLastSecond = state.commitTimes.filter(
      (at) => at >= now - 1000
    ).length
    state.commitTimes = []
    state.commitRates = pruneBefore(
      [...state.commitRates, { at: now, value: commitsLastSecond }],
      now - MINUTE
    )

    emit()
  }, 1000)

  const observers = [
    observe("longtask", (entry) => {
      state.longTasks = keepLast(
        [
          ...state.longTasks,
          {
            at: entry.startTime,
            duration: entry.duration,
            page: currentPage(),
          },
        ],
        100
      )
    }),
    observe("largest-contentful-paint", (entry) => {
      state.lcp = entry.startTime
    }),
    observe<LayoutShift>("layout-shift", recordLayoutShift),
    // Events under 16 ms can't be slow enough to matter
    observe<EventTiming>("event", recordEvent, {
      durationThreshold: 16,
    } as PerformanceObserverInit),
  ]

  return () => {
    running = false
    cancelAnimationFrame(frameRequest)
    clearInterval(tick)
    observers.forEach((observer) => observer?.disconnect())
  }
}

const subscribe = (listener: () => void) => {
  listeners = [...listeners, listener]
  if (!stopMonitor) stopMonitor = start()
  return () => {
    listeners = listeners.filter((l) => l !== listener)
    if (!listeners.length) {
      stopMonitor?.()
      stopMonitor = null
    }
  }
}

/** Clears everything recorded so far, e.g. to measure one page or one action */
export const resetPerfMonitor = () => {
  state = createState()
  state.frameWindowStart = performance.now()
  emit()
}

/** The latest snapshot, refreshed once a second while anything reads it */
export const usePerfSnapshot = () =>
  React.useSyncExternalStore(
    subscribe,
    () => snapshot,
    () => EMPTY
  )
