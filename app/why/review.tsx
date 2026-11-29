import {
  CameraIcon,
  GitPullRequestIcon,
  type LucideIcon,
  PlayIcon,
  SlidersHorizontalIcon,
  SmartphoneIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"

const STEPS: { icon: LucideIcon; label: string; toolbelt?: boolean }[] = [
  { icon: GitPullRequestIcon, label: "Agent opens a PR" },
  { icon: PlayIcon, label: "Run the app" },
  { icon: SlidersHorizontalIcon, label: "Set up the state", toolbelt: true },
  { icon: SmartphoneIcon, label: "Check it on a phone", toolbelt: true },
  { icon: CameraIcon, label: "Send a screenshot", toolbelt: true },
]

export function ReviewFigure() {
  return (
    <figure className="relative sm:pt-8">
      <div
        aria-hidden="true"
        className="absolute -inset-x-3 top-28 -bottom-4 rounded-2xl border border-dashed border-muted-foreground/40 sm:inset-x-auto sm:top-0 sm:right-0 sm:left-2/5"
      >
        <span className="absolute top-0 right-3 -translate-y-1/2 bg-background px-2 text-xs font-medium text-foreground sm:right-1/2 sm:translate-x-1/2">
          toolbelt
        </span>
      </div>
      <ol className="relative flex flex-col gap-6 sm:flex-row sm:gap-0">
        {STEPS.map((step, index) => {
          const startsGroup = step.toolbelt && !STEPS[index - 1]?.toolbelt
          const beforeGroup = !step.toolbelt && STEPS[index + 1]?.toolbelt
          return (
            <li
              key={step.label}
              className={cn(
                "group relative flex items-center gap-4 sm:flex-1 sm:flex-col sm:gap-3",
                startsGroup && "mt-4 sm:mt-0"
              )}
            >
              <span
                className={cn(
                  "absolute top-12 left-5 w-px bg-border group-last:hidden sm:hidden",
                  beforeGroup ? "-bottom-8" : "-bottom-4"
                )}
              />
              <span className="absolute top-5 right-[calc(-50%+2rem)] left-[calc(50%+2rem)] hidden h-px bg-border group-last:hidden sm:block" />
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-foreground [&>svg]:size-4">
                <step.icon />
              </span>
              <span className="text-sm leading-5 text-muted-foreground sm:text-center sm:text-xs">
                {step.label}
                {step.toolbelt && (
                  <span className="sr-only">, in toolbelt</span>
                )}
              </span>
            </li>
          )
        })}
      </ol>
    </figure>
  )
}
