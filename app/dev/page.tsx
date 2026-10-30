import type { Metadata } from "next"

import { DevToolbelt } from "./dev-toolbelt"

export const metadata: Metadata = {
  title: "Dev · toolbelt",
}

const checks = [
  "Each tool button opens its window above the button; Theme is a popover instead, and closes on a click away.",
  "Clicking a readout opens the same tool as its button.",
  "Windows drag by the title bar, resize from the corner and stack in focus order.",
  "Open windows and dragged positions survive a reload.",
  "The bar drops its labels, then its readouts, as the page narrows.",
  "⌘. (Ctrl+. elsewhere) hides and shows the bar; hiding offers Undo. Tooltips wait a moment before showing.",
  "The end of this page scrolls clear of the bar.",
  "Settings (the cog) open in a popover: move the bar to each edge, and windows, tooltips and the Viewport frame follow it.",
  "Settings: tool labels, readouts and making room for the bar apply at once and survive a reload; the resets work.",
  "Settings › Tools: hide and show tools, and drag them (or use the arrow keys on a grip) to reorder the bar.",
  "Screenshot: copies or downloads the screen or the full page without the toolbelt; while Viewport frames the page, the frame's page.",
  "Hide lives in the settings popover, beside the resets.",
  "Viewport: a device frames this page in an iframe, scaled to fit; its media queries follow the frame's width.",
  "Viewport: the grips resize the frame, Rotate swaps its sides, and W and H commit on Enter or blur.",
  "Viewport: the frame has no toolbelt of its own, and the hide shortcut works with focus inside it.",
]

/** Where toolbelt parts and tools are rendered and tried out during development */
export default function DevPage() {
  return (
    <>
      <main className="mx-auto flex max-w-2xl flex-col gap-8 px-6 py-16">
        <header className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold tracking-tight">Dev</h1>
          <p className="text-muted-foreground">
            The toolbelt as it stands, with stand-in tools. Things to check:
          </p>
        </header>
        <ol className="flex list-decimal flex-col gap-2 pl-5 text-sm">
          {checks.map((check) => (
            <li key={check}>{check}</li>
          ))}
        </ol>
        {/* Enough page to scroll, so the bar's reserved space shows */}
        <div className="flex flex-col gap-4">
          {Array.from({ length: 12 }, (_, index) => (
            <div key={index} className="h-24 rounded-lg border bg-muted/40" />
          ))}
        </div>
        <p className="text-sm text-muted-foreground">End of the page.</p>
      </main>
      <DevToolbelt />
    </>
  )
}
