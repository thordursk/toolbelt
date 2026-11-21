"use client"

import * as React from "react"
import { IconPlaceholder } from "@/components/icon-placeholder"

import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { usePersistedState } from "@/registry/toolbelt/hooks/use-persisted-state"
import { ToolbeltTool } from "@/registry/toolbelt/toolbar/toolbelt"

/**
 * An example of a tool of your own, as an app would write it: the app's
 * feature flags, overridden from the toolbelt. Nothing here is built in; it's
 * the toolbelt's parts and a few lines of the app's code. The README walks
 * through it.
 */

const FLAGS = [
  {
    id: "announcement",
    label: "Announcement bar",
    description: "A banner above the page",
    default: false,
  },
  {
    id: "annual-pricing",
    label: "Annual pricing",
    description: "Prices billed yearly",
    default: false,
  },
  {
    id: "new-onboarding",
    label: "New onboarding",
    description: "The redesigned sign-up flow",
    default: true,
  },
] as const

type FlagId = (typeof FLAGS)[number]["id"]

type Overrides = Partial<Record<FlagId, boolean>>

/** Overrides kept in this browser, shared by every component that reads them */
function useOverrides() {
  return usePersistedState<Overrides>("acme:flags", {})
}

/** A flag's value: its override from the toolbelt, or its default */
function useFlag(id: FlagId) {
  const [overrides] = useOverrides()
  return overrides[id] ?? FLAGS.find((flag) => flag.id === id)!.default
}

function FeatureFlagsPanel() {
  const [overrides, setOverrides] = useOverrides()

  const set = (id: FlagId, on: boolean, fallback: boolean) =>
    setOverrides((previous) => {
      const next = { ...previous }
      // Back at its default, a flag is no longer overridden
      if (on === fallback) delete next[id]
      else next[id] = on
      return next
    })

  return (
    <div className="flex flex-col p-1.5">
      {FLAGS.map((flag) => (
        <label
          key={flag.id}
          className="flex items-center gap-3 rounded-md px-2 py-1.5 hover:bg-muted"
        >
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="font-medium">{flag.label}</span>
            <span className="text-muted-foreground">{flag.description}</span>
          </span>
          <Switch
            size="sm"
            checked={overrides[flag.id] ?? flag.default}
            onCheckedChange={(on) => set(flag.id, on, flag.default)}
          />
        </label>
      ))}
      <Button
        variant="ghost"
        size="xs"
        className="mt-1 self-end"
        disabled={Object.keys(overrides).length === 0}
        onClick={() => setOverrides({})}
      >
        <IconPlaceholder
          lucide="RotateCcwIcon"
          tabler="IconRotate"
          hugeicons="RotateLeft01Icon"
          phosphor="ArrowCounterClockwiseIcon"
          remixicon="RiResetLeftLine"
          data-icon="inline-start"
        />
        Reset
      </Button>
    </div>
  )
}

/** The tool: a popover of switches, its button dotted while any is overridden */
function FeatureFlagsTool() {
  const [overrides] = useOverrides()
  return (
    <ToolbeltTool
      id="flags"
      label="Flags"
      icon={
        <IconPlaceholder
          lucide="FlagIcon"
          tabler="IconFlag"
          hugeicons="Flag02Icon"
          phosphor="FlagIcon"
          remixicon="RiFlagLine"
        />
      }
      display="popover"
      width={280}
      active={Object.keys(overrides).length > 0}
    >
      <FeatureFlagsPanel />
    </ToolbeltTool>
  )
}

/** How many flags are on, for a readout in the bar */
function FeatureFlagsReadout() {
  const [overrides] = useOverrides()
  const on = FLAGS.filter((flag) => overrides[flag.id] ?? flag.default).length
  return (
    <>
      <IconPlaceholder
        lucide="FlagIcon"
        tabler="IconFlag"
        hugeicons="Flag02Icon"
        phosphor="FlagIcon"
        remixicon="RiFlagLine"
        className="size-3"
      />
      {on}/{FLAGS.length}
    </>
  )
}

/** What the app does with a flag: here, a banner above the landing page */
function AnnouncementBar() {
  const shown = useFlag("announcement")
  if (!shown) return null
  return (
    <div className="flex items-center justify-center gap-2 bg-primary px-4 py-2 text-sm text-primary-foreground">
      <IconPlaceholder
        lucide="MegaphoneIcon"
        tabler="IconSpeakerphone"
        hugeicons="Megaphone01Icon"
        phosphor="MegaphoneIcon"
        remixicon="RiMegaphoneLine"
        className="size-4"
      />
      Smart alerts are here: get told the moment a metric moves.
    </div>
  )
}

export { AnnouncementBar, FeatureFlagsReadout, FeatureFlagsTool, useFlag }
