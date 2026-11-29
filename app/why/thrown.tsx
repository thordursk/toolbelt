import {
  CheckIcon,
  ChevronDownIcon,
  GitBranchIcon,
  LaptopIcon,
  type LucideIcon,
  Trash2Icon,
} from "lucide-react"

import { cn } from "@/lib/utils"

function Switch({ on = false }: { on?: boolean }) {
  return (
    <span
      className={cn(
        "flex h-3.5 w-6 shrink-0 items-center rounded-full p-0.5",
        on ? "justify-end bg-foreground/40" : "bg-muted-foreground/20"
      )}
    >
      <span className="size-2.5 rounded-full bg-background" />
    </span>
  )
}

function Bar({ width }: { width: number }) {
  return (
    <span
      className="h-1.5 rounded-full bg-foreground/25"
      style={{ width: `${width}%` }}
    />
  )
}

const THROWN: {
  file: string
  fate: string
  icon: LucideIcon
  tilt: string
  tool: React.ReactNode
}[] = [
  {
    file: "role-switcher.tsx",
    fate: "Deleted before merging",
    icon: Trash2Icon,
    tilt: "-rotate-2",
    tool: (
      <div className="flex flex-col gap-1.5 p-2.5">
        <span className="flex items-center justify-between rounded-md border px-2 py-1 text-[0.625rem]">
          Admin
          <ChevronDownIcon className="size-3" />
        </span>
        <div className="flex flex-col rounded-md border py-0.5 text-[0.625rem]">
          {["Admin", "Editor", "Guest"].map((role, index) => (
            <span
              key={role}
              className="flex items-center justify-between px-2 py-0.5"
            >
              {role}
              {index === 0 && <CheckIcon className="size-2.5" />}
            </span>
          ))}
        </div>
      </div>
    ),
  },
  {
    file: "fake-empty-list.ts",
    fate: "Left on an old branch",
    icon: GitBranchIcon,
    tilt: "rotate-1",
    tool: (
      <div className="flex flex-1 flex-col gap-3 p-2.5">
        <span className="flex items-center justify-between text-[0.625rem]">
          Empty list
          <Switch on />
        </span>
        <div className="flex flex-col gap-2">
          {[70, 50, 60].map((width) => (
            <Bar key={width} width={width} />
          ))}
        </div>
      </div>
    ),
  },
  {
    file: "flags-debug.html",
    fate: "Only on one laptop",
    icon: LaptopIcon,
    tilt: "-rotate-1",
    tool: (
      <div className="flex flex-col gap-2.5 p-2.5">
        <span className="text-[0.625rem]">Flags</span>
        {[
          { width: 60, on: true },
          { width: 45, on: false },
          { width: 70, on: true },
        ].map((flag) => (
          <span key={flag.width} className="flex items-center gap-2">
            <Bar width={flag.width} />
            <span className="ml-auto">
              <Switch on={flag.on} />
            </span>
          </span>
        ))}
      </div>
    ),
  },
]

export function ThrownFigure() {
  return (
    <figure className="flex flex-col gap-8 sm:gap-10">
      <div className="grid gap-10 sm:grid-cols-3 sm:gap-8">
        {THROWN.map((item) => (
          <div key={item.file} className="flex flex-col items-center gap-3.5">
            <div
              aria-hidden="true"
              className={cn(
                "flex h-32 w-full max-w-40 flex-col overflow-hidden rounded-lg border border-dashed border-muted-foreground/40 bg-background leading-4 text-muted-foreground opacity-80",
                item.tilt
              )}
            >
              {item.tool}
            </div>
            <span className="flex flex-col items-center gap-1 text-center">
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <item.icon className="size-3" />
                {item.fate}
              </span>
              <span className="font-mono text-[0.6875rem] text-muted-foreground/60 line-through">
                {item.file}
              </span>
            </span>
          </div>
        ))}
      </div>
      <figcaption className="text-center text-sm text-muted-foreground">
        Handy for one change, then gone.
      </figcaption>
    </figure>
  )
}
