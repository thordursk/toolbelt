import {
  ActivityIcon,
  CameraIcon,
  EllipsisVerticalIcon,
  FlagIcon,
  GripVerticalIcon,
  MonitorSmartphoneIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"

const BAR_PARTS = [
  { name: "Grip", note: "Drag to any edge" },
  { name: "Readouts", note: "Live metrics at a glance" },
  { name: "Tools", note: "Easy access to tools" },
  { name: "Settings", note: "Configure anything" },
]

export const DOCK_SHAPE =
  "rounded-[22px] supports-[corner-shape:squircle]:rounded-[28px] supports-[corner-shape:squircle]:[corner-shape:squircle]"
export const BUTTON_SHAPE =
  "rounded-[14px] supports-[corner-shape:squircle]:rounded-[20px] supports-[corner-shape:squircle]:[corner-shape:squircle]"

const Divider = () => <span className="h-5 w-px shrink-0 bg-border" />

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

export function BarParts({ glow = false }: { glow?: boolean }) {
  const [grip, readouts, tools, settings] = BAR_PARTS
  return (
    <div className="relative isolate flex justify-center py-16">
      {glow && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 -z-10 hidden h-20 w-[min(24rem,100%)] -translate-1/2 rounded-[50%] bg-foreground/5 blur-2xl dark:block"
        />
      )}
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
