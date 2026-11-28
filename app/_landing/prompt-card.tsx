"use client"

import * as React from "react"
import {
  CheckIcon,
  ChevronDownIcon,
  CopyIcon,
  SparklesIcon,
  XIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { CopyButton } from "./copy-button"
import { useCopy } from "./use-copy"

const SWAP =
  "col-start-1 row-start-1 transition-[opacity,translate,scale,filter] duration-200 ease-out motion-reduce:transition-none"
const SHOWN = "opacity-100 blur-none"
const HIDDEN = "opacity-0 blur-[2px]"

const ICON_SWAP =
  "shrink-0 transition-[scale] duration-200 ease-out motion-reduce:transition-none"

export function CopyPromptButton({
  text,
  label = "Copy prompt",
  className,
  ...props
}: { text: string; label?: string } & Omit<
  React.ComponentProps<typeof Button>,
  "onClick" | "children"
>) {
  const { state, copy } = useCopy(text)
  const faces = [
    { state: "idle", icon: CopyIcon, text: label, place: "" },
    { state: "copied", icon: CheckIcon, text: "Copied", place: "" },
    {
      state: "failed",
      icon: XIcon,
      text: "Couldn't copy",
      place: "absolute inset-0 justify-center whitespace-nowrap",
    },
  ] as const
  return (
    <Button onClick={copy} className={className} {...props}>
      <span className="relative grid justify-items-center gap-[inherit]">
        {faces.map((face) => {
          const shown = face.state === state
          const Icon = face.icon
          return (
            <span
              key={face.state}
              aria-hidden={!shown}
              className={cn(
                SWAP,
                "inline-flex items-center gap-[inherit]",
                face.place,
                shown
                  ? SHOWN
                  : cn(
                      HIDDEN,
                      face.state === "idle"
                        ? "-translate-y-1.5"
                        : "translate-y-1.5"
                    )
              )}
            >
              <Icon
                data-icon="inline-start"
                aria-hidden="true"
                className={cn(ICON_SWAP, !shown && "scale-50")}
              />
              {face.text}
            </span>
          )
        })}
      </span>
      <span role="status" className="sr-only">
        {state === "idle"
          ? ""
          : faces.find((face) => face.state === state)?.text}
      </span>
    </Button>
  )
}

export function PromptCard({
  prompt,
  title = "Prompt",
  collapsed = false,
  copyButton = true,
  className,
}: {
  prompt: string
  title?: string
  collapsed?: boolean
  copyButton?: boolean | "icon"
  className?: string
}) {
  const [open, setOpen] = React.useState(!collapsed)

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border bg-card/60 shadow-sm",
        className
      )}
    >
      <div
        className={cn(
          "flex h-11 items-center justify-between gap-2 border-b bg-muted/40 pl-3.5",
          copyButton === false ? "pr-3.5" : "pr-1.5"
        )}
      >
        <span className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
          <SparklesIcon className="size-3.5 shrink-0" />
          <span className="truncate">{title}</span>
        </span>
        {copyButton === "icon" ? (
          <CopyButton text={prompt} label="Copy prompt" />
        ) : (
          copyButton && <CopyPromptButton text={prompt} size="sm" />
        )}
      </div>
      <div className="relative">
        <pre
          className={cn(
            "overflow-hidden p-4 font-mono text-[12.5px] leading-6 break-words whitespace-pre-wrap text-muted-foreground",
            !open && "max-h-52"
          )}
          style={
            open
              ? undefined
              : {
                  maskImage:
                    "linear-gradient(to bottom, black 40%, transparent)",
                  WebkitMaskImage:
                    "linear-gradient(to bottom, black 40%, transparent)",
                }
          }
        >
          <code>{prompt}</code>
        </pre>
        {collapsed && (
          <div
            className={cn(
              "flex justify-center pb-3",
              !open && "absolute inset-x-0 bottom-0"
            )}
          >
            <Button
              variant="outline"
              size="xs"
              className={cn(
                "rounded-full shadow-sm transition-[color,background-color,border-color,box-shadow] hover:bg-muted/80 dark:hover:bg-muted",
                open
                  ? "bg-background dark:bg-muted"
                  : "bg-background/80 backdrop-blur-sm dark:bg-muted/80"
              )}
              onClick={() => setOpen((previous) => !previous)}
            >
              {open ? "Show less" : "Show all"}
              <ChevronDownIcon
                data-icon="inline-end"
                className={cn("transition-transform", open && "rotate-180")}
              />
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
