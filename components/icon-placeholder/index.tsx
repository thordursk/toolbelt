"use client"

import * as React from "react"
import { HugeiconsIcon } from "@hugeicons/react"

import { ICONS } from "./icons"

/**
 * An icon in whichever icon library the site is showing, so the toolbelt
 * can be seen in each. The registry ships these as they are, and the shadcn
 * CLI replaces each with the project's own library on install, by the name
 * given for it: `<IconPlaceholder lucide="XIcon" tabler="IconX" … />`
 * becomes `<XIcon />` from lucide-react, or `<IconX />` from Tabler. Not
 * part of the registry; only this site draws them
 */

export const ICON_LIBRARIES = [
  { name: "lucide", title: "Lucide" },
  { name: "tabler", title: "Tabler Icons" },
  { name: "hugeicons", title: "HugeIcons" },
  { name: "phosphor", title: "Phosphor Icons" },
  { name: "remixicon", title: "Remix Icon" },
] as const

export type IconLibrary = (typeof ICON_LIBRARIES)[number]["name"]

// The library shown, for the whole page: set by the playground, Lucide
// elsewhere, as components.json names it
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
  // As the shadcn CLI writes each library's icons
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
