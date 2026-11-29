import {
  CircleAlertIcon,
  InboxIcon,
  LockIcon,
  type LucideIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"

function Row({
  width,
  locked = false,
  compact = false,
}: {
  width: number
  locked?: boolean
  compact?: boolean
}) {
  return (
    <div
      className={cn(
        "flex items-center border-t first:border-t-0",
        compact ? "gap-1 px-1.5 py-1.5" : "gap-2 px-2.5 py-2"
      )}
    >
      <span
        className={cn(
          "shrink-0 rounded-full bg-muted-foreground/25",
          compact ? "size-2" : "size-3"
        )}
      />
      <span
        className="h-1.5 rounded-full bg-foreground/25"
        style={{ width: `${width}%` }}
      />
      {compact ? null : locked ? (
        <LockIcon className="ml-auto size-3 shrink-0 text-muted-foreground/60" />
      ) : (
        <span className="ml-auto h-1.5 w-6 shrink-0 rounded-full bg-muted-foreground/20" />
      )}
    </div>
  )
}

function Message({ icon: Icon, text }: { icon: LucideIcon; text: string }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-1.5 px-4 text-center text-muted-foreground">
      <Icon className="size-4" />
      <span className="text-[0.625rem]">{text}</span>
    </div>
  )
}

const STATES: { label: string; screen: React.ReactNode; phone?: boolean }[] = [
  {
    label: "Empty",
    screen: <Message icon={InboxIcon} text="No projects yet" />,
  },
  {
    label: "Loading",
    screen: (
      <div className="flex flex-col gap-2 p-2.5">
        {[70, 50, 60].map((width) => (
          <span
            key={width}
            className="h-3 animate-pulse rounded bg-muted motion-reduce:animate-none"
            style={{ width: `${width}%` }}
          />
        ))}
      </div>
    ),
  },
  {
    label: "Lots of data",
    screen: (
      <div>
        {[55, 40, 62, 48, 35, 58].map((width) => (
          <Row key={width} width={width} />
        ))}
      </div>
    ),
  },
  {
    label: "Something broke",
    screen: <Message icon={CircleAlertIcon} text="Couldn't load" />,
  },
  {
    label: "Signed in as a guest",
    screen: (
      <div>
        {[55, 40, 62].map((width) => (
          <Row key={width} width={width} locked />
        ))}
      </div>
    ),
  },
  {
    label: "On a phone",
    phone: true,
    screen: (
      <div>
        {[70, 55, 80, 60, 45, 65].map((width) => (
          <Row key={width} width={width} compact />
        ))}
      </div>
    ),
  },
]

export function StatesFigure() {
  return (
    <figure className="flex flex-col gap-8 sm:gap-10">
      <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 sm:gap-x-8 sm:gap-y-10">
        {STATES.map((state) => (
          <div key={state.label} className="flex flex-col gap-3.5">
            <div className="flex flex-1 items-end justify-center">
              <div
                className={cn(
                  "flex flex-col overflow-hidden rounded-lg border bg-background shadow-xs",
                  state.phone
                    ? "aspect-[1/2] w-[37.5%] max-w-[66px]"
                    : "aspect-[4/3] w-full max-w-44"
                )}
              >
                <div className="flex h-5 shrink-0 items-center gap-1 border-b px-2">
                  {[0, 1, 2].map((dot) => (
                    <span
                      key={dot}
                      className="size-1 rounded-full bg-muted-foreground/30"
                    />
                  ))}
                </div>
                {state.screen}
              </div>
            </div>
            <span className="text-center text-xs text-muted-foreground">
              {state.label}
            </span>
          </div>
        ))}
      </div>
      <figcaption className="text-center text-sm text-muted-foreground">
        One screen, six things to check.
      </figcaption>
    </figure>
  )
}
