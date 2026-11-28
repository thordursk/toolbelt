import {
  DatabaseIcon,
  FileIcon,
  FlagIcon,
  GripVerticalIcon,
  UserRoundIcon,
} from "lucide-react"

import { DOCK_SHAPE } from "../_landing/bar-parts"

const THROWN = [
  { file: "role-switcher.tsx", fate: "Deleted before merging" },
  { file: "fake-empty-list.ts", fate: "Left on an old branch" },
  { file: "flags-debug.html", fate: "Only on one laptop" },
]

const KEPT = [
  {
    icon: <UserRoundIcon />,
    name: "Roles",
    note: "Switch who you're signed in as",
  },
  {
    icon: <DatabaseIcon />,
    name: "Mock data",
    note: "Empty, loading, error, lots",
  },
  { icon: <FlagIcon />, name: "Flags", note: "Turn features on and off" },
]

export function KeptFigure() {
  return (
    <figure className="flex flex-col gap-3">
      <div className="grid gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-2">
        <div className="flex flex-col gap-4 bg-background p-5">
          <span className="text-sm text-muted-foreground">Thrown away</span>
          <ul className="flex flex-col gap-3">
            {THROWN.map((item) => (
              <li key={item.file} className="flex items-start gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-dashed text-muted-foreground/60 [&>svg]:size-4">
                  <FileIcon />
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="truncate font-mono text-xs text-muted-foreground line-through">
                    {item.file}
                  </span>
                  <span className="text-xs text-muted-foreground/70">
                    {item.fate}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col gap-4 bg-background p-5">
          <span className="text-sm text-muted-foreground">
            Kept in the toolbelt
          </span>
          <div
            aria-hidden="true"
            className={`flex h-10 w-fit items-center gap-1 border bg-background p-1.5 text-muted-foreground shadow-sm ${DOCK_SHAPE}`}
          >
            <GripVerticalIcon className="size-3.5 text-muted-foreground/60" />
            {KEPT.map((tool) => (
              <span
                key={tool.name}
                className="flex size-7 items-center justify-center rounded-md [&>svg]:size-4"
              >
                {tool.icon}
              </span>
            ))}
          </div>
          <ul className="flex flex-col gap-3">
            {KEPT.map((tool) => (
              <li key={tool.name} className="flex items-start gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border text-foreground [&>svg]:size-4">
                  {tool.icon}
                </span>
                <span className="flex flex-col">
                  <span className="text-sm font-medium">{tool.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {tool.note}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <figcaption className="text-center text-sm text-muted-foreground">
        The same tools, built once and kept for everyone.
      </figcaption>
    </figure>
  )
}
