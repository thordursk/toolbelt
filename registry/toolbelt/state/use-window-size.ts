"use client"

import * as React from "react"

type WindowSize = { width: number; height: number }

let size: WindowSize | null = null

// The same object until the window resizes, as useSyncExternalStore needs
function getSize() {
  if (
    !size ||
    size.width !== window.innerWidth ||
    size.height !== window.innerHeight
  ) {
    size = { width: window.innerWidth, height: window.innerHeight }
  }
  return size
}

function subscribe(onChange: () => void) {
  window.addEventListener("resize", onChange)
  return () => window.removeEventListener("resize", onChange)
}

/** The browser window's inner size, or null on the server and while hydrating */
export function useWindowSize() {
  return React.useSyncExternalStore(subscribe, getSize, () => null)
}
