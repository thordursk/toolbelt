# 0007. Performance is measured in-page, without app code, and rated against published thresholds

Status: Accepted

## Context

The Performance tool should work in any app it's dropped into, with no instrumentation. It shouldn't distort what it measures, even though it renders inside the app's own React tree.

## Decision

- **Cheap while idle.** Observers run only while something subscribes (the bar's readout or the tool's window). The snapshot is rebuilt once a second rather than per event, so the monitor never re-renders the page at frame rate. A hidden tab doesn't paint, so its frame rate isn't sampled.
- **React commits come from the DevTools hook**, not a `<Profiler>`, so the app needs no code. In development the hook is present even without the extension, since React Refresh installs it, and React keeps each commit's render time on the root fiber. The hook's commit callback is wrapped once and stays in place, idle while nothing is listening. The toolbelt's own renders count, except the commit each snapshot causes, which the monitor leaves out. Each component reading the snapshot marks the commit that brings it a new one, in a layout effect. React runs layout effects before it reports the commit to the hook, so the hook skips exactly that commit, once per root, and counts every other commit, including an app commit straight after a snapshot. A reader marks only a snapshot new to it, so mounting marks nothing, and neither does StrictMode re-running its effects after the commit is reported.
- **The toolbelt's UI isn't measured.** Interactions with it and its DOM nodes are skipped (see ADR 0002).
- **Published thresholds.** Web Vitals use web.dev's Core Web Vitals thresholds. Blocking time uses Lighthouse's TBT bands over the last 10 s. DOM size uses Lighthouse's 800/1,400 nodes. A commit is slow when it's over one frame's budget. An idle page commits nothing, so a steady commit rate while nothing changes means something is causing re-renders. Heap is rated as a share of the limit.
- **Approximations.** INP is the worst interaction, less one for every 50 interactions (the web-vitals approximation). CLS is the largest burst of shifts, with a session ending after a 1 s gap or 5 s. An interaction's events (pointerdown, pointerup, click) are merged by `interactionId`, and it's listed under the longest event's duration and name. Events under 16 ms are ignored. A click is named after the control it lands in, not the icon `<path>` under the pointer.
- **Display.** Only values that need attention get a dot; good ones stay plain. The readout's dot is the worst of the frame rate, the last 10 s of blocking time and the commit rate. shadcn themes have no warning or success colour, so these fall back to amber and green unless the project defines them. The frame-rate chart scales to the display rate the samples reach, so a 120 Hz screen fits. Its SVG stretches with non-scaling strokes.
- The numbers are measured in the developer's browser on their machine. The tool presents them for comparing changes against each other, not as the users' experience.

## Consequences

- A commit that brings a new snapshot is left out whole, even when it also carries an app update batched with it.

## Where

`registry/toolbelt/tools/perf-monitor.ts`, `registry/toolbelt/tools/performance.tsx`.
