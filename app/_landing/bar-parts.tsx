import {
  ActivityIcon,
  CameraIcon,
  EllipsisVerticalIcon,
  FlagIcon,
  GripVerticalIcon,
  MonitorSmartphoneIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"

/** The parts a bar is composed from, in the order the diagram shows them */
export const BAR_PARTS = [
  { name: "Grip", note: "Drag to any edge" },
  { name: "Readouts", note: "Live metrics at a glance" },
  { name: "Tools", note: "Easy access to tools" },
  { name: "Settings", note: "Configure anything" },
]

/**
 * The dock's shape and its buttons', as the toolbar draws them and a little
 * larger: 40px buttons in an 8px padding, a squircle where the browser draws
 * corner shapes
 */
export const DOCK_SHAPE =
  "rounded-[22px] supports-[corner-shape:squircle]:rounded-[28px] supports-[corner-shape:squircle]:[corner-shape:squircle]"
export const BUTTON_SHAPE =
  "rounded-[14px] supports-[corner-shape:squircle]:rounded-[20px] supports-[corner-shape:squircle]:[corner-shape:squircle]"

const Divider = () => <span className="h-5 w-px shrink-0 bg-border" />

/**
 * A hand-drawn arrow, pointing up from its foot: a wobbly curve and a head of
 * two strokes, each a little off. The parts size only their own icons
 * (`[&>svg]`), so they leave it be
 */
function Arrow({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 40"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("h-10 w-6 shrink-0", className)}
    >
      <path d="M15 38c-6-5-9-11-7.5-18.5C8.5 14 10.5 9 12.5 4" />
      <path d="M7.5 8.5 12.5 4l3.2 5.6" />
    </svg>
  )
}

/**
 * A note on a part of the dock, above or below it, with an arrow to it. The
 * arrow's tip sits over the part's middle; the text runs off to the side the
 * note is aligned to, so notes at the dock's ends stay over the dock
 */
function Note({
  side,
  align = "center",
  children,
}: {
  side: "top" | "bottom"
  align?: "start" | "center" | "end"
  children: React.ReactNode
}) {
  return (
    <span
      className={cn(
        "pointer-events-none absolute flex gap-0.5 font-sans text-xs whitespace-nowrap text-muted-foreground",
        side === "bottom"
          ? "top-full mt-1 flex-col"
          : "bottom-full mb-1 flex-col-reverse",
        align === "start" && "left-1/2 -translate-x-3 items-start",
        align === "center" && "left-1/2 -translate-x-1/2 items-center",
        align === "end" && "right-1/2 translate-x-3 items-end"
      )}
    >
      <Arrow
        className={cn(
          side === "top" && "-scale-y-100",
          align === "end" && "-scale-x-100"
        )}
      />
      {children}
    </span>
  )
}

/**
 * The bar's parts: the dock as the toolbar draws it, with a hand-drawn note
 * on each part, alternating above and below so they don't crowd
 */
export function BarParts() {
  const [grip, readouts, tools, settings] = BAR_PARTS
  return (
    <div className="flex justify-center py-16">
      {/* What the notes say, for screen readers; the drawing is hidden */}
      <ul className="sr-only">
        {BAR_PARTS.map((part) => (
          <li key={part.name}>
            {part.name}: {part.note}
          </li>
        ))}
      </ul>
      <div
        aria-hidden="true"
        className={cn(
          "flex h-14 items-center gap-1.5 border bg-background p-2 font-mono text-sm text-muted-foreground shadow-lg",
          DOCK_SHAPE
        )}
      >
        <span className="relative flex h-10 w-5 shrink-0 items-center justify-center text-muted-foreground/60 [&>svg]:size-4">
          <GripVerticalIcon />
          <Note side="top" align="start">
            {grip.note}
          </Note>
        </span>
        <Divider />
        <div className="relative flex h-10 items-center gap-1.5 px-3 whitespace-nowrap">
          <span className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-emerald-500" />
            <span className="text-foreground">60</span> fps
          </span>
          <span className="mx-1.5 hidden h-5 w-px bg-border sm:inline-block" />
          <span className="hidden items-center gap-2 sm:flex">
            <span className="size-2 rounded-full bg-muted-foreground/40" />
            <span className="text-foreground">1440 × 900</span>
          </span>
          <Note side="bottom">{readouts.note}</Note>
        </div>
        <Divider />
        <div className="relative flex shrink-0 items-center">
          {[
            <ActivityIcon key="a" className="size-5" />,
            <MonitorSmartphoneIcon key="b" className="size-5" />,
            <CameraIcon key="c" className="size-5" />,
            <FlagIcon key="d" className="size-5" />,
          ].map((icon, index) => (
            <span
              key={index}
              className={cn(
                "flex size-[2.375rem] items-center justify-center",
                // The open tool, as the toolbar shows it
                index === 1 && "bg-muted text-foreground",
                BUTTON_SHAPE
              )}
            >
              {icon}
            </span>
          ))}
          <Note side="top">{tools.note}</Note>
        </div>
        <Divider />
        <span className="relative flex size-[2.375rem] shrink-0 items-center justify-center [&>svg]:size-5">
          <EllipsisVerticalIcon />
          <Note side="bottom" align="end">
            {settings.note}
          </Note>
        </span>
      </div>
    </div>
  )
}
