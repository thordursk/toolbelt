"use client"

import * as React from "react"

export type CopyState = "idle" | "copied" | "failed"

export const COPY_FEEDBACK_MS = 1800

export function useCopy(text: string, ms = COPY_FEEDBACK_MS) {
  const [state, setState] = React.useState<CopyState>("idle")

  React.useEffect(() => {
    if (state === "idle") return
    const timeout = setTimeout(() => setState("idle"), ms)
    return () => clearTimeout(timeout)
  }, [state, ms])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setState("copied")
    } catch {
      setState("failed")
    }
  }

  return { state, copy }
}
