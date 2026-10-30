"use client"

import * as React from "react"
import {
  PanelBottomIcon,
  PanelLeftIcon,
  PanelRightIcon,
  PanelTopIcon,
  SettingsIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Kbd } from "@/components/ui/kbd"
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  ToolbeltInfo,
  ToolbeltTip,
  useToggleShortcutLabel,
  useToolbelt,
  type ToolbeltPosition,
  type ToolbeltSettings,
} from "@/registry/toolbelt/toolbar/toolbelt"

/**
 * The toolbelt's settings: a button in the bar that opens them in a popover,
 * rather than a window like a tool's. With no children it shows every
 * built-in setting; pass children to choose which, in what order, and to add
 * your own as `ToolbeltSettingsRow`s, reading and writing through
 * `useToolbelt`.
 */
function ToolbeltSettings({
  label = "Settings",
  children,
}: {
  label?: string
  children?: React.ReactNode
}) {
  const { popupSide } = useToolbelt()
  const shortcutLabel = useToggleShortcutLabel()
  const popup = React.useRef<HTMLDivElement>(null)
  return (
    <Popover>
      <ToolbeltTip content={label}>
        <PopoverTrigger
          render={
            <Button
              size="icon-xs"
              variant="ghost"
              aria-label={label}
              data-slot="toolbelt-settings-trigger"
            />
          }
        >
          <SettingsIcon />
        </PopoverTrigger>
      </ToolbeltTip>
      <PopoverContent
        side={popupSide}
        align="end"
        sideOffset={8}
        // The popup itself, not its first control: that's the info icon,
        // whose card would open with the popover
        ref={popup}
        initialFocus={popup}
        data-slot="toolbelt-settings"
        className="w-64 gap-0 p-0 text-xs"
      >
        <div className="flex items-center gap-1.5 px-3 py-2.5">
          <PopoverTitle className="text-xs">Settings</PopoverTitle>
          <ToolbeltInfo>
            <p>Settings are kept in this browser.</p>
            <p>
              <Kbd>{shortcutLabel}</Kbd> hides and shows the developer tools.
            </p>
          </ToolbeltInfo>
        </div>
        <Separator />
        <FieldGroup className="gap-2.5 p-3">
          {children ?? (
            <>
              <ToolbeltSettingsPosition />
              <ToolbeltSettingsToolLabels />
              <ToolbeltSettingsReadouts />
              <ToolbeltSettingsReserveSpace />
              <Separator className="my-1" />
              <ToolbeltSettingsReset />
            </>
          )}
        </FieldGroup>
      </PopoverContent>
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

/** Resets the windows or the settings */
function ToolbeltSettingsReset() {
  const { resetWindows, resetSettings } = useToolbelt()
  return (
    <div className="flex gap-2">
      <ToolbeltTip content="Close every window and forget where it was dragged">
        <Button
          size="sm"
          variant="outline"
          className="flex-1"
          onClick={resetWindows}
        >
          Reset windows
        </Button>
      </ToolbeltTip>
      <ToolbeltTip content="Back to the default settings">
        <Button
          size="sm"
          variant="outline"
          className="flex-1"
          onClick={resetSettings}
        >
          Reset settings
        </Button>
      </ToolbeltTip>
    </div>
  )
}

export {
  ToolbeltSettings,
  ToolbeltSettingsRow,
  ToolbeltSettingsPosition,
  ToolbeltSettingsToolLabels,
  ToolbeltSettingsReadouts,
  ToolbeltSettingsReserveSpace,
  ToolbeltSettingsReset,
}
