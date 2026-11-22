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
  page: string | null
  openPage: (page: string | null) => void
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
  const vertical = settings.position === "left" || settings.position === "right"
  const [open, setOpen] = React.useState(false)
  const [page, setPage] = React.useState<string | null>(null)
  const [slot, setSlot] = React.useState<HTMLDivElement | null>(null)
  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) setPage(null)
      }}
    >
      <ToolbeltTip content={label}>
        <PopoverTrigger
          render={
            <ToolbeltToolButton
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
        className="max-h-[min(var(--available-height),30rem)] w-64"
      >
        <SettingsPagesContext value={{ page, openPage: setPage, slot }}>
          <div
            className={cn("flex min-h-0 flex-col", page !== null && "hidden")}
          >
            <div className={LIST_INSET}>
              <div className={cn("flex items-center gap-1.5 py-2.5", ROW)}>
                <PopoverTitle className="text-xs">Settings</PopoverTitle>
                <ToolbeltInfo>
                  <p>Settings are kept in this browser.</p>
                  <p>
                    <Kbd>{shortcutLabel}</Kbd> hides and shows the developer
                    tools.
                  </p>
                </ToolbeltInfo>
              </div>
            </div>
            <Separator />
            <ScrollArea
              viewportClassName={cn("flex flex-col py-1.5", LIST_INSET)}
            >
              {children ?? (
                <>
                  <ToolbeltSettingsPosition />
                  <ToolbeltSettingsReserveSpace />
                  <ToolbeltSettingsTools />
                  <ToolbeltSettingsReadouts />
                  <Separator className="my-1.5" />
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

const LIST_INSET = "px-1.5"

const ROW = "rounded-md px-2"

const CLICKABLE_ROW = "cursor-pointer hover:bg-muted"

const ROW_BUTTON = `${ROW} h-8 text-xs dark:hover:bg-muted`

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
  htmlFor?: string
  children: React.ReactNode
}) {
  return (
    <div
      data-slot="toolbelt-settings-row"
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
  children: React.ReactNode
}) {
  const { page, openPage, slot } = React.useContext(SettingsPagesContext)
  const link = React.useRef<HTMLButtonElement>(null)
  const back = React.useRef<HTMLButtonElement>(null)
  const showing = page === id
  const wasShowing = React.useRef(false)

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
        className={cn(ROW_BUTTON, "justify-between font-normal")}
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
            <div className={cn("flex items-center gap-1 p-1", info && "pr-3")}>
              <Button
                ref={back}
                variant="ghost"
                size="sm"
                aria-label={`${label}, back to settings`}
                onClick={() => openPage(null)}
                className={cn(
                  ROW_BUTTON,
                  "flex-1 justify-start gap-1.5 font-medium"
                )}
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

const moveTo = (ids: string[], id: string, index: number) => {
  const next = ids.filter((other) => other !== id)
  next.splice(index, 0, id)
  return next
}

type SortableItem = {
  id: string
  label: string
  icon?: React.ReactNode
  shown: boolean
}

function SortableList({
  label,
  items,
  empty,
  onOrderChange,
  onShownChange,
}: {
  label: string
  items: SortableItem[]
  empty: string
  onOrderChange: (ids: string[]) => void
  onShownChange: (id: string, shown: boolean) => void
}) {
  const [preview, setPreview] = React.useState<string[] | null>(null)
  const [dragging, setDragging] = React.useState<string | null>(null)
  const list = React.useRef<HTMLUListElement>(null)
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
            onDragEnd={() => {
              setDragging(null)
              setPreview(null)
            }}
            data-slot="toolbelt-settings-item"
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

const withShown = (hidden: string[], id: string, shown: boolean) =>
  shown ? hidden.filter((other) => other !== id) : [...hidden, id]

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
