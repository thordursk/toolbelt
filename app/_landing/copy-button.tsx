"use client"

import { CheckIcon, CopyIcon, XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

import { useCopy } from "./use-copy"

const ICONS = {
  idle: <CopyIcon />,
  copied: <CheckIcon />,
  failed: <XIcon />,
}

export function CopyButton({
  text,
  label = "Copy",
  className,
}: {
  text: string
  label?: string
  className?: string
}) {
  const { state, copy } = useCopy(text)
  const status = { idle: label, copied: "Copied", failed: "Couldn't copy" }[
    state
  ]

  return (
    <Tooltip>
      <TooltipTrigger
        closeOnClick={false}
        render={
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={status}
            className={cn(
              "text-muted-foreground",
              state === "failed" && "text-destructive",
              className
            )}
            onClick={copy}
          />
        }
      >
        {ICONS[state]}
      </TooltipTrigger>
      <TooltipContent>{status}</TooltipContent>
    </Tooltip>
  )
}
