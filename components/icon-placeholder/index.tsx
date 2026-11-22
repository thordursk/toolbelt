"use client"

import * as React from "react"
import { HugeiconsIcon } from "@hugeicons/react"

import { ICONS } from "./icons"

export const ICON_LIBRARIES = [
  { name: "lucide", title: "Lucide" },
  { name: "tabler", title: "Tabler Icons" },
  { name: "hugeicons", title: "HugeIcons" },
  { name: "phosphor", title: "Phosphor Icons" },
  { name: "remixicon", title: "Remix Icon" },
] as const

export type IconLibrary = (typeof ICON_LIBRARIES)[number]["name"]

let current: IconLibrary = "lucide"
const listeners = new Set<() => void>()

export function setIconLibrary(library: IconLibrary) {
  current = library
  for (const listener of listeners) listener()
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useIconLibrary() {
  return React.useSyncExternalStore(
    subscribe,
    () => current,
    () => "lucide" as IconLibrary
  )
}

type IconPlaceholderProps = Record<IconLibrary, string> &
  React.SVGProps<SVGSVGElement> &
  Record<`data-${string}`, string>

export function IconPlaceholder({
  lucide,
  tabler,
  hugeicons,
  phosphor,
  remixicon,
  ...props
}: IconPlaceholderProps) {
  const library = useIconLibrary()
  const name = { lucide, tabler, hugeicons, phosphor, remixicon }[library]
  const icon = (ICONS[library] as Record<string, unknown>)[name]
  if (!icon) {
    throw new Error(
      `No ${library} icon "${name}" in components/icon-placeholder/icons.ts. Run \`pnpm icons\`.`
    )
  }
  if (library === "hugeicons") {
    return (
      <HugeiconsIcon
        icon={icon as React.ComponentProps<typeof HugeiconsIcon>["icon"]}
        strokeWidth={2}
        {...(props as object)}
      />
    )
  }
  const Icon = icon as React.ComponentType<Record<string, unknown>>
  return library === "phosphor" ? (
    <Icon strokeWidth={2} {...props} />
  ) : (
    <Icon {...props} />
  )
}
