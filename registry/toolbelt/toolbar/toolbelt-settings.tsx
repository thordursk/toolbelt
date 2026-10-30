"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  EyeOffIcon,
  GripVerticalIcon,
  PanelBottomIcon,
  PanelLeftIcon,
  PanelRightIcon,
  PanelTopIcon,
  SettingsIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Kbd } from "@/components/ui/kbd"
import { Popover, PopoverTitle, PopoverTrigger } from "@/components/ui/popover"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"
import {
  ToolbeltInfo,
  ToolbeltPopoverContent,
  ToolbeltTip,
  ToolbeltToolButton,
  useToggleShortcutLabel,
  useToolbelt,
  type ToolbeltPosition,
  type ToolbeltSettings,
} from "@/registry/toolbelt/toolbar/toolbelt"

type SettingsPages = {
  /** The page showing in place of the main list, or null for the list */
  page: string | null
  openPage: (page: string | null) => void
  /** Where the showing page renders, beside the hidden main list */
  slot: HTMLDivElement | null
}

const SettingsPagesContext = React.createContext<SettingsPages>({
  page: null,
  openPage: () => {},
  slot: null,
})

/**
 * The toolbelt's settings: a button in the bar that opens them in a popover,
 * rather than a window like a tool's. With no children it shows every
 * built-in setting; pass children to choose which, in what order, and to add
 * your own as `ToolbeltSettingsRow`s and `ToolbeltSettingsPage`s, reading and
 * writing through `useToolbelt`.
 */
function ToolbeltSettings({
  label = "Settings",
  children,
}: {
  label?: string
  children?: React.ReactNode
}) {
  const shortcutLabel = useToggleShortcutLabel()
  const [open, setOpen] = React.useState(false)
  const [page, setPage] = React.useState<string | null>(null)
  const [slot, setSlot] = React.useState<HTMLDivElement | null>(null)
  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        // Opens on the main list again, whichever page it closed on
        if (!next) setPage(null)
      }}
    >
      <ToolbeltTip content={label}>
        <PopoverTrigger
          render={
            <ToolbeltToolButton
              // Pressed while the settings are open, as a tool's is
              pressed={open}
              aria-label={label}
              data-slot="toolbelt-settings-trigger"
            />
          }
        >
          <SettingsIcon />
        </PopoverTrigger>
      </ToolbeltTip>
      <ToolbeltPopoverContent
        align="end"
        data-slot="toolbelt-settings"
        // No taller than the room off the bar, so long lists scroll
        className="max-h-[min(var(--available-height),30rem)] w-64"
      >
        <SettingsPagesContext value={{ page, openPage: setPage, slot }}>
          {/* Hidden rather than unmounted while a page shows, since the pages
              are among its children */}
          <div
            className={cn("flex min-h-0 flex-col", page !== null && "hidden")}
          >
            <div className="flex items-center gap-1.5 px-3 py-2.5">
              <PopoverTitle className="text-xs">Settings</PopoverTitle>
              <ToolbeltInfo>
                <p>Settings are kept in this browser.</p>
                <p>
                  <Kbd>{shortcutLabel}</Kbd> hides and shows the developer
                  tools.
                </p>
              </ToolbeltInfo>
            </div>
            <Separator />
            <FieldGroup className="min-h-0 gap-1.5 overflow-y-auto p-3">
              {children ?? (
                <>
                  <ToolbeltSettingsPosition />
                  <ToolbeltSettingsToolLabels />
                  <ToolbeltSettingsReadouts />
                  <ToolbeltSettingsReserveSpace />
                  <ToolbeltSettingsTools />
                  <Separator className="my-1" />
                  {/* One row, so the footer takes little room */}
                  <div className="-mx-1 flex items-center justify-between">
                    <ToolbeltSettingsReset />
                    <ToolbeltSettingsHide />
                  </div>
                </>
              )}
            </FieldGroup>
          </div>
          <div
            ref={setSlot}
            data-slot="toolbelt-settings-page"
            className={cn("flex min-h-0 flex-col", page === null && "hidden")}
          />
        </SettingsPagesContext>
      </ToolbeltPopoverContent>
    </Popover>
  )
}

/**
 * One setting: its label, with an optional info hover, and its control at
 * the end of the row. Use it for settings of your own
 */
function ToolbeltSettingsRow({
  label,
  info,
  htmlFor,
  children,
}: {
  label: string
  /** An explanation behind an info icon beside the label */
  info?: React.ReactNode
  /** The control's id, so clicking the label reaches it */
  htmlFor?: string
  children: React.ReactNode
}) {
  return (
    <Field
      orientation="horizontal"
      data-slot="toolbelt-settings-row"
      className="min-h-7 gap-3"
    >
      <div className="flex flex-1 items-center gap-1.5">
        <FieldLabel htmlFor={htmlFor} className="text-xs font-normal">
          {label}
        </FieldLabel>
        {info && <ToolbeltInfo>{info}</ToolbeltInfo>}
      </div>
      {children}
    </Field>
  )
}

/**
 * A row that opens a page of its own in the settings popover, in place of the
 * main list, with a back button. `summary` sits at the end of the row
 */
function ToolbeltSettingsPage({
  id,
  label,
  summary,
  info,
  children,
}: {
  id: string
  label: string
  summary?: React.ReactNode
  /** An explanation behind an info icon in the page's header */
  info?: React.ReactNode
  /** The page's content */
  children: React.ReactNode
}) {
  const { page, openPage, slot } = React.useContext(SettingsPagesContext)
  const link = React.useRef<HTMLButtonElement>(null)
  const back = React.useRef<HTMLButtonElement>(null)
  const showing = page === id
  const wasShowing = React.useRef(false)

  // Into the page at its back button, and back out at the row that opened it
  React.useEffect(() => {
    if (showing) back.current?.focus()
    else if (wasShowing.current) link.current?.focus()
    wasShowing.current = showing
  }, [showing])

  return (
    <>
      <Button
        ref={link}
        variant="ghost"
        size="sm"
        onClick={() => openPage(id)}
        data-slot="toolbelt-settings-page-link"
        className="-mx-2 h-8 justify-between px-2 text-xs font-normal"
      >
        {label}
        <span className="flex items-center gap-1 text-muted-foreground">
          {summary}
          <ChevronRightIcon />
        </span>
      </Button>
      {showing &&
        slot &&
        createPortal(
          <>
            {/* The whole header goes back; an info icon sits beside it, as a
                button can't hold another */}
            <div className={cn("flex items-center gap-1 p-1", info && "pr-3")}>
              <Button
                ref={back}
                variant="ghost"
                size="sm"
                aria-label={`${label}, back to settings`}
                onClick={() => openPage(null)}
                className="h-8 flex-1 justify-start gap-1.5 px-2 text-xs font-medium"
              >
                <ChevronLeftIcon data-icon="inline-start" />
                {label}
              </Button>
              {info && <ToolbeltInfo>{info}</ToolbeltInfo>}
            </div>
            <Separator />
            {/* The header stays; the content scrolls when it's too long */}
            <div className="flex min-h-0 flex-col gap-1.5 overflow-y-auto p-3">
              {children}
            </div>
          </>,
          slot
        )}
    </>
  )
}

/** One pick from a few, as a row of small toggles; the pressed one stays pressed */
function SettingsChoice<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: { value: T; label: string; icon?: React.ReactNode }[]
  onChange: (value: T) => void
}) {
  return (
    <ToggleGroup
      aria-label={label}
      variant="outline"
      size="sm"
      spacing={0}
      value={[value]}
      onValueChange={([next]) => {
        const option = options.find((o) => o.value === next)
        if (option) onChange(option.value)
      }}
    >
      {options.map((option) => (
        <ToggleGroupItem
          key={option.value}
          value={option.value}
          aria-label={option.label}
          className="h-6 min-w-6 px-1.5 text-xs"
        >
          {option.icon ?? option.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}

const POSITIONS: {
  value: ToolbeltPosition
  label: string
  icon: React.ReactNode
}[] = [
  { value: "bottom", label: "Bottom", icon: <PanelBottomIcon /> },
  { value: "top", label: "Top", icon: <PanelTopIcon /> },
  { value: "left", label: "Left", icon: <PanelLeftIcon /> },
  { value: "right", label: "Right", icon: <PanelRightIcon /> },
]

/** The edge of the page the bar runs along */
function ToolbeltSettingsPosition() {
  const { settings, updateSettings } = useToolbelt()
  return (
    <ToolbeltSettingsRow label="Position">
      <SettingsChoice
        label="Position"
        value={settings.position}
        options={POSITIONS}
        onChange={(position) => updateSettings({ position })}
      />
    </ToolbeltSettingsRow>
  )
}

const TOOL_LABELS: {
  value: ToolbeltSettings["toolLabels"]
  label: string
}[] = [
  { value: "auto", label: "Auto" },
  { value: "always", label: "On" },
  { value: "never", label: "Off" },
]

/** Whether tools show their names beside their icons */
function ToolbeltSettingsToolLabels() {
  const { settings, updateSettings } = useToolbelt()
  return (
    <ToolbeltSettingsRow
      label="Labels"
      info={
        <>
          <p>Names beside the tools&apos; icons.</p>
          <p>
            Auto shows them once the bar has room for them all. A bar along the
            side shows icons only.
          </p>
        </>
      }
    >
      <SettingsChoice
        label="Labels"
        value={settings.toolLabels}
        options={TOOL_LABELS}
        onChange={(toolLabels) => updateSettings({ toolLabels })}
      />
    </ToolbeltSettingsRow>
  )
}

/** Whether the bar shows its readouts */
function ToolbeltSettingsReadouts() {
  const { settings, updateSettings } = useToolbelt()
  return (
    <ToolbeltSettingsRow
      label="Readouts"
      info="Live values at the start of the bar, such as the viewport's size."
      htmlFor="toolbelt-settings-readouts"
    >
      <Switch
        id="toolbelt-settings-readouts"
        size="sm"
        checked={settings.readouts}
        onCheckedChange={(readouts) => updateSettings({ readouts })}
      />
    </ToolbeltSettingsRow>
  )
}

/** Whether the page makes room for the bar or lies under it */
function ToolbeltSettingsReserveSpace() {
  const { settings, updateSettings } = useToolbelt()
  return (
    <ToolbeltSettingsRow
      label="Make room"
      info="Pads the page so the bar never covers it. Off, the bar lies over the page."
      htmlFor="toolbelt-settings-reserve-space"
    >
      <Switch
        id="toolbelt-settings-reserve-space"
        size="sm"
        checked={settings.reserveSpace}
        onCheckedChange={(reserveSpace) => updateSettings({ reserveSpace })}
      />
    </ToolbeltSettingsRow>
  )
}

/** `id` moved to `index`, the rest keeping their order */
const moveTo = (ids: string[], id: string, index: number) => {
  const next = ids.filter((other) => other !== id)
  next.splice(index, 0, id)
  return next
}

/**
 * The tools in the bar's order, each with a switch to show or hide it.
 * Dragged to reorder, or from its grip with the arrow keys
 */
function ToolList() {
  const { tools, settings, updateSettings } = useToolbelt()
  // While dragging, the order as it would drop; saved on the drop
  const [preview, setPreview] = React.useState<string[] | null>(null)
  const [dragging, setDragging] = React.useState<string | null>(null)
  const list = React.useRef<HTMLUListElement>(null)
  // A tool moved from the keyboard, whose grip takes focus again once moved
  const [moved, setMoved] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!moved) return
    list.current
      ?.querySelector<HTMLElement>(`[data-tool-grip="${CSS.escape(moved)}"]`)
      ?.focus()
  }, [moved, tools])

  if (tools.length === 0) {
    return <p className="text-muted-foreground">No tools in the bar.</p>
  }

  const ids = preview ?? tools.map((tool) => tool.id)
  const byId = new Map(tools.map((tool) => [tool.id, tool]))
  const saveOrder = (toolOrder: string[]) => updateSettings({ toolOrder })
  const setShown = (id: string, shown: boolean) =>
    updateSettings({
      hiddenTools: shown
        ? settings.hiddenTools.filter((hidden) => hidden !== id)
        : [...settings.hiddenTools, id],
    })

  return (
    <ul ref={list} aria-label="Tools" className="-mx-1 flex flex-col gap-0.5">
      {ids.map((id, index) => {
        const tool = byId.get(id)
        if (!tool) return null
        return (
          <li
            key={id}
            draggable
            onDragStart={(e) => {
              setDragging(id)
              setPreview(ids)
              e.dataTransfer.effectAllowed = "move"
              e.dataTransfer.setData("text/plain", id)
            }}
            onDragOver={(e) => {
              if (!dragging) return
              e.preventDefault()
              if (dragging !== id) setPreview(moveTo(ids, dragging, index))
            }}
            onDrop={(e) => {
              e.preventDefault()
              if (preview) saveOrder(preview)
            }}
            // Also after a drop outside the list, which leaves the order as it was
            onDragEnd={() => {
              setDragging(null)
              setPreview(null)
            }}
            data-slot="toolbelt-settings-tool"
            className={cn(
              "flex h-8 items-center gap-2 rounded-md px-1",
              dragging === id && "bg-muted opacity-60"
            )}
          >
            <button
              type="button"
              aria-label={`Move ${tool.label}, with the arrow keys`}
              data-tool-grip={id}
              onKeyDown={(e) => {
                const to =
                  e.key === "ArrowUp"
                    ? index - 1
                    : e.key === "ArrowDown"
                      ? index + 1
                      : -1
                if (to < 0 || to >= ids.length) return
                e.preventDefault()
                saveOrder(moveTo(ids, id, to))
                setMoved(id)
              }}
              className="flex cursor-grab rounded-sm text-muted-foreground outline-none hover:text-foreground focus-visible:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 active:cursor-grabbing"
            >
              <GripVerticalIcon className="size-3.5" />
            </button>
            <span className="flex text-muted-foreground [&_svg]:size-3.5">
              {tool.icon}
            </span>
            <span
              className={cn(
                "flex-1 truncate",
                !tool.shown && "text-muted-foreground"
              )}
            >
              {tool.label}
            </span>
            <Switch
              size="sm"
              checked={tool.shown}
              onCheckedChange={(shown) => setShown(tool.id, shown)}
              aria-label={`Show ${tool.label} in the bar`}
            />
          </li>
        )
      })}
    </ul>
  )
}

/** Which tools the bar shows, and in what order, on a page of its own */
function ToolbeltSettingsTools() {
  const { tools } = useToolbelt()
  const shown = tools.filter((tool) => tool.shown).length
  return (
    <ToolbeltSettingsPage
      id="tools"
      label="Tools"
      summary={`${shown} of ${tools.length}`}
    >
      <ToolList />
    </ToolbeltSettingsPage>
  )
}

/** Resets the windows or the settings, as two small buttons after a label */
function ToolbeltSettingsReset() {
  const { resetWindows, resetSettings } = useToolbelt()
  return (
    <div className="flex items-center gap-0.5">
      <span className="mr-1 text-muted-foreground">Reset</span>
      <ToolbeltTip content="Close every window and forget where it was dragged">
        <Button size="xs" variant="ghost" onClick={resetWindows}>
          Windows
        </Button>
      </ToolbeltTip>
      <ToolbeltTip content="Back to the default settings">
        <Button size="xs" variant="ghost" onClick={resetSettings}>
          Settings
        </Button>
      </ToolbeltTip>
    </div>
  )
}

/** Hides the toolbelt until its shortcut is pressed again */
function ToolbeltSettingsHide() {
  const { hide } = useToolbelt()
  const shortcutLabel = useToggleShortcutLabel()
  return (
    <ToolbeltTip
      content={
        <>
          Hide dev tools <Kbd>{shortcutLabel}</Kbd>
        </>
      }
    >
      <Button
        size="icon-xs"
        variant="ghost"
        aria-label="Hide dev tools"
        onClick={hide}
      >
        <EyeOffIcon />
      </Button>
    </ToolbeltTip>
  )
}

export {
  ToolbeltSettings,
  ToolbeltSettingsRow,
  ToolbeltSettingsPage,
  ToolbeltSettingsTools,
  ToolbeltSettingsPosition,
  ToolbeltSettingsToolLabels,
  ToolbeltSettingsReadouts,
  ToolbeltSettingsReserveSpace,
  ToolbeltSettingsReset,
  ToolbeltSettingsHide,
}
