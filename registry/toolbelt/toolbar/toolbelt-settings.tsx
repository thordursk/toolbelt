"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { IconPlaceholder } from "@/components/icon-placeholder"

import { Button } from "@/registry/toolbelt/primitives/button"
import { Kbd } from "@/registry/toolbelt/primitives/kbd"
import {
  Popover,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/toolbelt/primitives/popover"
import { ScrollArea } from "@/registry/toolbelt/primitives/scroll-area"
import { Separator } from "@/registry/toolbelt/primitives/separator"
import { Switch } from "@/registry/toolbelt/primitives/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/toolbelt/primitives/select"
import { cn } from "@/lib/utils"
import {
  TOOLBELT_UI_ATTRIBUTE,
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
  const { settings } = useToolbelt()
  // Across the bar, as the grip's dots are
  const vertical = settings.position === "left" || settings.position === "right"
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
          {vertical ? (
            <IconPlaceholder
              lucide="EllipsisIcon"
              tabler="IconDots"
              hugeicons="MoreHorizontalIcon"
              phosphor="DotsThreeIcon"
              remixicon="RiMoreLine"
            />
          ) : (
            <IconPlaceholder
              lucide="EllipsisVerticalIcon"
              tabler="IconDotsVertical"
              hugeicons="MoreVerticalIcon"
              phosphor="DotsThreeVerticalIcon"
              remixicon="RiMore2Line"
            />
          )}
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
            {/* In line with the rows' labels: the list's padding and theirs */}
            <div className="flex items-center gap-1.5 px-3.5 py-2.5">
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
            <ScrollArea viewportClassName="flex flex-col p-1.5">
              {children ?? (
                <>
                  <ToolbeltSettingsPosition />
                  <ToolbeltSettingsReserveSpace />
                  <ToolbeltSettingsTools />
                  <ToolbeltSettingsReadouts />
                  <Separator className="my-1.5" />
                  {/* One row, so the footer takes little room */}
                  <div className="flex items-center justify-between pl-2">
                    <ToolbeltSettingsReset />
                    <ToolbeltSettingsHide />
                  </div>
                </>
              )}
            </ScrollArea>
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

/** A settings row's shape, in line with the list's other rows */
const ROW = "rounded-md px-2"

/** A row a click works: highlighted under the pointer, as the flags tool's are */
const CLICKABLE_ROW = "cursor-pointer hover:bg-muted"

/**
 * A click on a row that missed its controls, which then works the row's
 * main control, as a label does. Clicks on a control, the label itself (which
 * already reaches its control) or an info icon are left to them
 */
const missedControls = (e: React.MouseEvent) =>
  !(e.target as Element).closest(
    "button, a, input, label, [role=switch], [data-slot=toolbelt-info]"
  )

/**
 * One setting: its label, with an optional info hover, and its control at
 * the end of the row. With `htmlFor`, a click anywhere on the row works the
 * control. Use it for settings of your own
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
    <div
      data-slot="toolbelt-settings-row"
      // Only a row a click works is highlighted; one with controls of its
      // own, such as a dropdown, leaves the pointer to them
      className={cn(
        "flex min-h-8 w-full items-center gap-3",
        ROW,
        htmlFor && CLICKABLE_ROW
      )}
      onClick={(e) => {
        if (htmlFor && missedControls(e))
          document.getElementById(htmlFor)?.click()
      }}
    >
      <div className="flex flex-1 items-center gap-1.5">
        <label
          htmlFor={htmlFor}
          className={cn(
            "flex w-fit items-center gap-2 text-xs leading-snug font-normal select-none",
            htmlFor && "cursor-pointer"
          )}
        >
          {label}
        </label>
        {info && <ToolbeltInfo>{info}</ToolbeltInfo>}
      </div>
      {children}
    </div>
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
        // The rows' hover, which a ghost button halves in dark mode
        className="h-8 justify-between rounded-md px-2 text-xs font-normal dark:hover:bg-muted"
      >
        {label}
        <span className="flex items-center gap-1 text-muted-foreground">
          {summary}
          <IconPlaceholder
            lucide="ChevronRightIcon"
            tabler="IconChevronRight"
            hugeicons="ArrowRight01Icon"
            phosphor="CaretRightIcon"
            remixicon="RiArrowRightSLine"
          />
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
                // The rows' hover, which a ghost button halves in dark mode
                className="h-8 flex-1 justify-start gap-1.5 px-2 text-xs font-medium dark:hover:bg-muted"
              >
                <IconPlaceholder
                  lucide="ChevronLeftIcon"
                  tabler="IconChevronLeft"
                  hugeicons="ArrowLeft01Icon"
                  phosphor="CaretLeftIcon"
                  remixicon="RiArrowLeftSLine"
                  data-icon="inline-start"
                />
                {label}
              </Button>
              {info && <ToolbeltInfo>{info}</ToolbeltInfo>}
            </div>
            <Separator />
            {/* The header stays; the content scrolls when it's too long */}
            <ScrollArea viewportClassName="flex flex-col gap-1.5 p-1.5">
              {children}
            </ScrollArea>
          </>,
          slot
        )}
    </>
  )
}

const POSITIONS: {
  value: ToolbeltPosition
  label: string
  icon: React.ReactNode
}[] = [
  {
    value: "bottom",
    label: "Bottom",
    icon: (
      <IconPlaceholder
        lucide="PanelBottomIcon"
        tabler="IconLayoutBottombar"
        hugeicons="LayoutBottomIcon"
        phosphor="AlignBottomIcon"
        remixicon="RiLayoutBottomLine"
      />
    ),
  },
  {
    value: "top",
    label: "Top",
    icon: (
      <IconPlaceholder
        lucide="PanelTopIcon"
        tabler="IconLayoutNavbar"
        hugeicons="LayoutTopIcon"
        phosphor="AlignTopIcon"
        remixicon="RiLayoutTopLine"
      />
    ),
  },
  {
    value: "left",
    label: "Left",
    icon: (
      <IconPlaceholder
        lucide="PanelLeftIcon"
        tabler="IconLayoutSidebar"
        hugeicons="LayoutLeftIcon"
        phosphor="AlignLeftIcon"
        remixicon="RiLayoutLeftLine"
      />
    ),
  },
  {
    value: "right",
    label: "Right",
    icon: (
      <IconPlaceholder
        lucide="PanelRightIcon"
        tabler="IconLayoutSidebarRight"
        hugeicons="LayoutRightIcon"
        phosphor="AlignRightIcon"
        remixicon="RiLayoutRightLine"
      />
    ),
  },
]

/** The edge of the page the dock floats at, picked from a dropdown */
function ToolbeltSettingsPosition() {
  const { settings, updateSettings } = useToolbelt()
  return (
    <ToolbeltSettingsRow label="Position">
      <Select
        items={POSITIONS}
        value={settings.position}
        onValueChange={(position) => {
          if (position) updateSettings({ position })
        }}
      >
        <SelectTrigger
          size="sm"
          aria-label="Position"
          className="h-7 w-28 text-xs"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent
          {...{ [TOOLBELT_UI_ATTRIBUTE]: "" }}
          alignItemWithTrigger={false}
          align="end"
        >
          {POSITIONS.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              className="text-xs"
            >
              {option.icon}
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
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

/** A row in a SortableList */
type SortableItem = {
  id: string
  label: string
  icon?: React.ReactNode
  shown: boolean
}

/**
 * Items in the bar's order, each with a switch to show or hide it, as the
 * Tools and Readouts pages list theirs. A click on a row works its switch.
 * Dragged to reorder, or from its grip with the arrow keys
 */
function SortableList({
  label,
  items,
  empty,
  onOrderChange,
  onShownChange,
}: {
  /** The list's name, and what each switch shows "in the bar" */
  label: string
  items: SortableItem[]
  /** Said when there's nothing to list */
  empty: string
  onOrderChange: (ids: string[]) => void
  onShownChange: (id: string, shown: boolean) => void
}) {
  // While dragging, the order as it would drop; saved on the drop
  const [preview, setPreview] = React.useState<string[] | null>(null)
  const [dragging, setDragging] = React.useState<string | null>(null)
  const list = React.useRef<HTMLUListElement>(null)
  // An item moved from the keyboard, whose grip takes focus again once moved
  const [moved, setMoved] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!moved) return
    list.current
      ?.querySelector<HTMLElement>(`[data-item-grip="${CSS.escape(moved)}"]`)
      ?.focus()
  }, [moved, items])

  if (items.length === 0) {
    return <p className="px-2 py-1.5 text-muted-foreground">{empty}</p>
  }

  const ids = preview ?? items.map((item) => item.id)
  const byId = new Map(items.map((item) => [item.id, item]))

  return (
    <ul ref={list} aria-label={label} className="flex flex-col">
      {ids.map((id, index) => {
        const item = byId.get(id)
        if (!item) return null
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
              if (preview) onOrderChange(preview)
            }}
            // Also after a drop outside the list, which leaves the order as it was
            onDragEnd={() => {
              setDragging(null)
              setPreview(null)
            }}
            data-slot="toolbelt-settings-item"
            // Shows or hides the item, as its switch does
            onClick={(e) => {
              if (missedControls(e)) onShownChange(item.id, !item.shown)
            }}
            className={cn(
              "flex h-8 items-center gap-2",
              ROW,
              CLICKABLE_ROW,
              dragging === id && "bg-muted opacity-60"
            )}
          >
            <button
              type="button"
              aria-label={`Move ${item.label}, with the arrow keys`}
              data-item-grip={id}
              onKeyDown={(e) => {
                const to =
                  e.key === "ArrowUp"
                    ? index - 1
                    : e.key === "ArrowDown"
                      ? index + 1
                      : -1
                if (to < 0 || to >= ids.length) return
                e.preventDefault()
                onOrderChange(moveTo(ids, id, to))
                setMoved(id)
              }}
              className="flex cursor-grab rounded-sm text-muted-foreground outline-none hover:text-foreground focus-visible:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 active:cursor-grabbing"
            >
              <IconPlaceholder
                lucide="GripVerticalIcon"
                tabler="IconGripVertical"
                hugeicons="DragDropVerticalIcon"
                phosphor="DotsSixVerticalIcon"
                remixicon="RiDraggable"
                className="size-3.5"
              />
            </button>
            {item.icon && (
              <span className="flex text-muted-foreground [&_svg]:size-3.5">
                {item.icon}
              </span>
            )}
            <span
              className={cn(
                "flex-1 truncate",
                !item.shown && "text-muted-foreground"
              )}
            >
              {item.label}
            </span>
            <Switch
              size="sm"
              checked={item.shown}
              onCheckedChange={(shown) => onShownChange(item.id, shown)}
              aria-label={`Show ${item.label} in the bar`}
            />
          </li>
        )
      })}
    </ul>
  )
}

/** `id` added to or taken out of a list of hidden ids */
const withShown = (hidden: string[], id: string, shown: boolean) =>
  shown ? hidden.filter((other) => other !== id) : [...hidden, id]

/** The tools in the bar's order, each with a switch to show or hide it */
function ToolList() {
  const { tools, settings, updateSettings } = useToolbelt()
  return (
    <SortableList
      label="Tools"
      items={tools}
      empty="No tools in the bar."
      onOrderChange={(toolOrder) => updateSettings({ toolOrder })}
      onShownChange={(id, shown) =>
        updateSettings({
          hiddenTools: withShown(settings.hiddenTools, id, shown),
        })
      }
    />
  )
}

/**
 * The readouts in the bar's order, each with a switch to show or hide it,
 * whether or not its tool is in the bar
 */
function ReadoutList() {
  const { readouts, tools, settings, updateSettings } = useToolbelt()
  return (
    <SortableList
      label="Readouts"
      items={readouts.map((readout) => ({
        id: readout.id,
        label: readout.label,
        icon: tools.find((tool) => tool.id === readout.tool)?.icon,
        shown: readout.shown,
      }))}
      empty="No readouts in the bar."
      onOrderChange={(readoutOrder) => updateSettings({ readoutOrder })}
      onShownChange={(id, shown) =>
        updateSettings({
          hiddenReadouts: withShown(settings.hiddenReadouts, id, shown),
        })
      }
    />
  )
}

/** Which readouts the bar shows, and in what order, on a page of its own */
function ToolbeltSettingsReadouts() {
  const { readouts } = useToolbelt()
  const shown = readouts.filter((readout) => readout.shown).length
  return (
    <ToolbeltSettingsPage
      id="readouts"
      label="Readouts"
      summary={`${shown} of ${readouts.length}`}
    >
      <ReadoutList />
    </ToolbeltSettingsPage>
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
        <IconPlaceholder
          lucide="EyeOffIcon"
          tabler="IconEyeOff"
          hugeicons="ViewOffIcon"
          phosphor="EyeSlashIcon"
          remixicon="RiEyeOffLine"
        />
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
  ToolbeltSettingsReadouts,
  ToolbeltSettingsReserveSpace,
  ToolbeltSettingsReset,
  ToolbeltSettingsHide,
}
