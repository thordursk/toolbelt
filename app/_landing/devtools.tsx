import {
  BellIcon,
  FlagIcon,
  ListIcon,
  SquareDashedMousePointerIcon,
  TreePalmIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"

import { Compare } from "./compare"
import { NextLogo } from "./logos"
import { PageSketch } from "./page-sketch"
import { Container, SectionHeading } from "./site"

/** TanStack's round badge: a palm against a sunset, as its devtools show it */
function TanStackBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-linear-to-b from-[#6bdaff] via-[#f9ffb5] to-[#ff7373] text-[#015064]",
        className
      )}
    >
      <TreePalmIcon className="size-[62%]" strokeWidth={2.5} />
    </span>
  )
}

/**
 * The page with each devtool's own controls on it, drawn as they look: the
 * Next.js indicator, TanStack's two buttons, React Scan's toolbar,
 * Agentation's button, a stats.js meter and an in-house flags panel
 */
function Without() {
  return (
    <div className="relative size-full bg-background">
      <PageSketch />

      {/* stats.js, pasted in years ago */}
      <div className="absolute top-12 left-4 flex w-24 flex-col bg-[#000022] p-0.5 font-mono text-[0.5625rem] leading-tight font-bold text-[#00ffff] shadow-lg">
        <span className="px-0.5">60 FPS (58-61)</span>
        <span className="mt-0.5 flex h-7 items-end gap-px bg-[#004444]">
          {[22, 24, 23, 25, 24, 19, 24, 25, 23, 24, 25, 24, 22, 25].map(
            (height, index) => (
              <span
                key={index}
                className="flex-1 bg-[#00ffff]"
                style={{ height }}
              />
            )
          )}
        </span>
      </div>

      {/* The team's own flags panel */}
      <div className="absolute top-12 right-4 hidden w-44 flex-col gap-1.5 rounded-lg border bg-card p-2.5 text-[0.6875rem] shadow-xl sm:flex">
        <span className="flex items-center gap-1.5 font-semibold [&_svg]:size-3">
          <FlagIcon /> Flags
        </span>
        {[
          ["New checkout", true],
          ["Beta dashboard", false],
        ].map(([label, on]) => (
          <span
            key={String(label)}
            className="flex items-center justify-between"
          >
            {label}
            <span
              className={cn(
                "flex h-3 w-5 items-center rounded-full p-px",
                on ? "justify-end bg-primary" : "bg-input"
              )}
            >
              <span className="size-2.5 rounded-full bg-background" />
            </span>
          </span>
        ))}
      </div>

      {/* Next.js's dev indicator */}
      <span className="absolute bottom-4 left-4 flex size-9 items-center justify-center rounded-full bg-black text-white shadow-lg ring-1 ring-white/15 [&_svg]:size-5">
        <NextLogo />
      </span>

      {/* TanStack Router's devtools button */}
      <span className="absolute bottom-4 left-16 flex items-center gap-2 rounded-md border border-[#667085] bg-[#191c24] py-1 pr-2 pl-1 text-xs shadow-lg">
        <TanStackBadge className="size-5" />
        <span className="h-4 w-px bg-[#475467]" />
        <span className="bg-linear-to-r from-[#98f30c] to-[#00f4a3] bg-clip-text font-semibold whitespace-nowrap text-transparent">
          TanStack Router
        </span>
      </span>

      {/* TanStack Query's devtools button */}
      <span className="absolute right-5 bottom-16 rounded-full p-1 shadow-md">
        <TanStackBadge className="size-10" />
      </span>

      {/* Agentation's button */}
      <span className="absolute right-[13.5rem] bottom-4 hidden size-10 items-center justify-center rounded-full bg-[#1a1a1a] text-white shadow-lg sm:flex [&_svg]:size-4">
        <ListIcon />
      </span>

      {/* React Scan's toolbar */}
      <span className="absolute right-4 bottom-4 flex h-9 items-center gap-3 rounded-lg border border-white/10 bg-black px-3 text-white shadow-lg [&_svg]:size-4 [&_svg]:opacity-80">
        <SquareDashedMousePointerIcon />
        <span className="relative">
          <BellIcon />
          <span className="absolute -top-1 -right-1.5 flex size-3 items-center justify-center rounded-full bg-red-500 text-[0.5rem] font-semibold">
            2
          </span>
        </span>
        <span className="flex h-4 w-7 items-center justify-end rounded-full bg-[#7a68e7] p-0.5">
          <span className="size-3 rounded-full bg-white" />
        </span>
        <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[0.625rem]">
          <span className="text-emerald-400">60</span> FPS
        </span>
      </span>
    </div>
  )
}

/**
 * The same page with the real toolbelt on it, every one of those devtools a
 * tool in its bar: the page at /demo/compare, framed, so it can be clicked
 */
function With() {
  return (
    <iframe
      src="/demo/compare"
      title="The page with toolbelt"
      loading="lazy"
      // Out of the tab order: the comparison is a picture to drag
      tabIndex={-1}
      // The page fits the frame, so it never scrolls
      scrolling="no"
      className="block size-full border-0 bg-background"
    />
  )
}

export function Devtools() {
  return (
    <section id="devtools" className="scroll-mt-14 py-16 sm:py-24">
      <Container className="flex flex-col gap-12 sm:gap-16">
        <SectionHeading center title="One bar to rule them all">
          No more devtools fighting over the corners of your page.
        </SectionHeading>

        <Compare
          before={<Without />}
          after={<With />}
          beforeLabel="Without toolbelt"
          afterLabel="With toolbelt"
          url="localhost:3000"
          className="h-[26rem] sm:aspect-[16/10] sm:h-auto"
        />
      </Container>
    </section>
  )
}
