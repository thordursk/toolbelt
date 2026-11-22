"use client"

import * as React from "react"
import Link from "next/link"
import { useTheme } from "next-themes"

import {
  ICON_LIBRARIES,
  IconPlaceholder,
  setIconLibrary,
  type IconLibrary,
} from "@/components/icon-placeholder"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"
import { usePersistedState } from "@/registry/toolbelt/state/use-persisted-state"
import {
  Toolbelt,
  ToolbeltBar,
  ToolbeltReadout,
  ToolbeltReadouts,
  ToolbeltSeparator,
  ToolbeltTools,
  type ToolDisplay,
} from "@/registry/toolbelt/toolbar/toolbelt"
import { ToolbeltSettings } from "@/registry/toolbelt/toolbar/toolbelt-settings"
import { DesignTokensTool } from "@/registry/toolbelt/tools/design-tokens"
import {
  PerformanceReadout,
  PerformanceTool,
} from "@/registry/toolbelt/tools/performance"
import { ScreenshotTool } from "@/registry/toolbelt/tools/screenshot"
import {
  ViewportReadout,
  ViewportTool,
} from "@/registry/toolbelt/tools/viewport"

import { AnnouncementBar, FeatureFlagsTool } from "../demo/feature-flags"
import { Landing } from "../demo/landing"
import { Logo } from "../_landing/site"
import registry from "@/registry.json"

import {
  cssFromRules,
  FONTS,
  RADII,
  RESTYLED_THEMES,
  THEMES,
  themeCss,
  type PlaygroundTheme,
} from "./themes"

/**
 * The toolbelt in the kinds of projects it's installed into: each icon
 * library shadcn offers, a few themes, radii and fonts, light and dark, and
 * tools in windows or popovers. The choices are set the way a project sets
 * them, as CSS variables and its icon library, so the toolbelt, the built-in
 * tools and the app under them all follow. Remembered in this browser, so
 * the Viewport tool's framed page matches
 */

type Options = {
  icons: IconLibrary
  theme: string
  radius: string
  font: string
  display: ToolDisplay
  /** The app's theme, or its own: shadcn's default, from toolbelt-theme */
  toolbeltTheme: "app" | "own"
}

/** The CSS the toolbelt-theme item adds to a project, from the registry */
const TOOLBELT_THEME_CSS = cssFromRules(
  registry.items.find((item) => item.name === "toolbelt-theme")!.css!
)

const DEFAULTS: Options = {
  icons: "lucide",
  theme: "Neutral",
  radius: "0.625rem",
  font: "Inter",
  display: "window",
  toolbeltTheme: "app",
}

function usePlaygroundOptions() {
  const [stored, setStored] = usePersistedState<Partial<Options>>(
    "toolbelt-playground:options",
    {}
  )
  const options = { ...DEFAULTS, ...stored }
  const set = <K extends keyof Options>(key: K, value: Options[K]) =>
    setStored((previous) => ({ ...previous, [key]: value }))
  return [options, set] as const
}

const noSubscription = () => () => {}

/**
 * The page's mode from next-themes, after hydration only: the server
 * doesn't know it, so the markup it sends can't show it
 */
function useMode() {
  const { resolvedTheme, setTheme } = useTheme()
  const hydrated = React.useSyncExternalStore(
    noSubscription,
    () => true,
    () => false
  )
  return [hydrated ? resolvedTheme : undefined, setTheme] as const
}

/** A sample of icons, as the toolbelt draws them in the chosen library */
function IconSample() {
  return (
    <div className="flex items-center gap-3 text-muted-foreground [&_svg]:size-4">
      <IconPlaceholder
        lucide="ActivityIcon"
        tabler="IconActivity"
        hugeicons="Activity01Icon"
        phosphor="PulseIcon"
        remixicon="RiPulseLine"
      />
      <IconPlaceholder
        lucide="MonitorSmartphoneIcon"
        tabler="IconDevices"
        hugeicons="ComputerPhoneSyncIcon"
        phosphor="DevicesIcon"
        remixicon="RiDeviceLine"
      />
      <IconPlaceholder
        lucide="CameraIcon"
        tabler="IconCamera"
        hugeicons="Camera01Icon"
        phosphor="CameraIcon"
        remixicon="RiCameraLine"
      />
      <IconPlaceholder
        lucide="SwatchBookIcon"
        tabler="IconPalette"
        hugeicons="SwatchIcon"
        phosphor="SwatchesIcon"
        remixicon="RiPaletteLine"
      />
      <IconPlaceholder
        lucide="FlagIcon"
        tabler="IconFlag"
        hugeicons="Flag02Icon"
        phosphor="FlagIcon"
        remixicon="RiFlagLine"
      />
      <IconPlaceholder
        lucide="EllipsisVerticalIcon"
        tabler="IconDotsVertical"
        hugeicons="MoreVerticalIcon"
        phosphor="DotsThreeVerticalIcon"
        remixicon="RiMore2Line"
      />
    </div>
  )
}

function Control({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      {children}
    </div>
  )
}

/** A choice from a short list, as buttons */
function Choice<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: { value: T; label: React.ReactNode }[]
  onChange: (value: T) => void
}) {
  return (
    <ToggleGroup
      aria-label={label}
      variant="outline"
      size="sm"
      spacing={0}
      value={[value]}
      onValueChange={([next]) => next && onChange(next as T)}
      className="w-full"
    >
      {options.map((option) => (
        <ToggleGroupItem
          key={option.value}
          value={option.value}
          className="flex-1 text-xs"
        >
          {option.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}

function ThemeGrid({
  themes,
  options,
  set,
}: {
  themes: PlaygroundTheme[]
  options: Options
  set: ReturnType<typeof usePlaygroundOptions>[1]
}) {
  return (
    <div className="grid grid-cols-4 gap-1.5">
      {themes.map((theme) => (
        <button
          key={theme.name}
          type="button"
          aria-pressed={options.theme === theme.name}
          onClick={() => {
            set("theme", theme.name)
            // The radius and font it's made for, still changeable below
            if (theme.radius) set("radius", theme.radius)
            if (theme.font) set("font", theme.font)
          }}
          className={cn(
            "flex flex-col items-center gap-1 rounded-md border p-1.5 text-[0.625rem] outline-none hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-ring/50",
            options.theme === theme.name &&
              "border-sidebar-primary bg-sidebar-accent"
          )}
        >
          <span
            className="size-4 rounded-full ring-1 ring-foreground/15"
            style={{ background: theme.swatch }}
          />
          {theme.name}
        </button>
      ))}
    </div>
  )
}

function Controls({
  options,
  set,
}: {
  options: Options
  set: ReturnType<typeof usePlaygroundOptions>[1]
}) {
  const [mode, setMode] = useMode()
  return (
    <div className="flex flex-col gap-5">
      <Control label="Icon library">
        <Select
          items={ICON_LIBRARIES.map((library) => ({
            value: library.name,
            label: library.title,
          }))}
          value={options.icons}
          onValueChange={(next) => next && set("icons", next as IconLibrary)}
        >
          <SelectTrigger size="sm" className="w-full text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false}>
            <SelectGroup>
              {ICON_LIBRARIES.map((library) => (
                <SelectItem
                  key={library.name}
                  value={library.name}
                  className="text-xs"
                >
                  {library.title}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <IconSample />
      </Control>

      <Control label="Theme">
        <ThemeGrid themes={THEMES} options={options} set={set} />
      </Control>

      <Control label="Restyled components">
        <p className="-mt-1 text-[0.625rem] text-pretty text-muted-foreground">
          Themes that also rework the app&apos;s shadcn components, as a project
          with a look of its own edits its components/ui. The toolbelt has its
          own, so it takes only their tokens.
        </p>
        <ThemeGrid themes={RESTYLED_THEMES} options={options} set={set} />
      </Control>

      <Control label="Mode">
        <Choice
          label="Mode"
          value={mode === "dark" ? "dark" : mode === "light" ? "light" : ""}
          options={[
            { value: "light", label: "Light" },
            { value: "dark", label: "Dark" },
          ]}
          onChange={setMode}
        />
      </Control>

      <Control label="Radius">
        <Choice
          label="Radius"
          value={options.radius}
          options={RADII.map((radius) => ({
            value: radius,
            label: radius.replace("rem", ""),
          }))}
          onChange={(next) => set("radius", next)}
        />
      </Control>

      <Control label="Font">
        <Choice
          label="Font"
          value={options.font}
          options={FONTS.map((font) => ({
            value: font.name,
            label: font.name,
          }))}
          onChange={(next) => set("font", next)}
        />
      </Control>

      <Control label="Toolbelt theme">
        <Choice
          label="Toolbelt theme"
          value={options.toolbeltTheme}
          options={[
            { value: "app", label: "The app's" },
            { value: "own", label: "Its own" },
          ]}
          onChange={(next) => set("toolbeltTheme", next)}
        />
        <p className="text-[0.625rem] text-pretty text-muted-foreground">
          {options.toolbeltTheme === "own"
            ? "shadcn's default theme, light and dark, from the toolbelt-theme item, whatever the app's theme is."
            : "The app's tokens, as the toolbelt installs by default."}
        </p>
      </Control>

      <Control label="Tools open in">
        <Choice
          label="Tools open in"
          value={options.display}
          options={[
            { value: "window", label: "Windows" },
            { value: "popover", label: "Popovers" },
          ]}
          onChange={(next) => set("display", next)}
        />
      </Control>

      <Separator />

      <button
        type="button"
        onClick={() => {
          for (const key of Object.keys(DEFAULTS) as (keyof Options)[]) {
            set(key, DEFAULTS[key])
          }
        }}
        className="self-start text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
      >
        Reset to shadcn&apos;s defaults
      </button>
    </div>
  )
}

/** The bar as the demo composes it, with each built-in tool */
function PlaygroundToolbelt({ display }: { display: ToolDisplay }) {
  const [mode, setMode] = useMode()
  return (
    <Toolbelt storageKey="toolbelt-playground">
      <ToolbeltBar>
        <ToolbeltReadouts>
          <ToolbeltReadout tool="performance" label="Performance">
            <PerformanceReadout />
          </ToolbeltReadout>
          <ToolbeltReadout tool="viewport" label="Viewport">
            <ViewportReadout />
          </ToolbeltReadout>
        </ToolbeltReadouts>
        <ToolbeltTools>
          <PerformanceTool display={display} />
          <ViewportTool display={display} />
          <ScreenshotTool />
          <DesignTokensTool
            display={display}
            mode={mode}
            onModeChange={setMode}
          />
          <FeatureFlagsTool />
          <ToolbeltSeparator />
          <ToolbeltSettings />
        </ToolbeltTools>
      </ToolbeltBar>
    </Toolbelt>
  )
}

export function Playground() {
  const [options, set] = usePlaygroundOptions()
  const theme =
    [...THEMES, ...RESTYLED_THEMES].find((t) => t.name === options.theme) ??
    THEMES[0]
  const font = FONTS.find((f) => f.name === options.font) ?? FONTS[0]

  // The icon library for the whole page, back to Lucide on the way out
  React.useEffect(() => {
    setIconLibrary(options.icons)
  }, [options.icons])
  React.useEffect(() => () => setIconLibrary("lucide"), [])

  return (
    <>
      <style>
        {themeCss({ theme, radius: options.radius, font: font.value }) +
          (options.toolbeltTheme === "own" ? ` ${TOOLBELT_THEME_CSS}` : "")}
      </style>
      <aside className="z-30 flex flex-col gap-6 border-b bg-sidebar p-5 text-sidebar-foreground md:fixed md:inset-y-0 md:left-0 md:w-72 md:overflow-y-auto md:border-r md:border-b-0 md:border-sidebar-border">
        <div className="flex flex-col gap-1">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <Logo className="size-5" />
            toolbelt
          </Link>
          <h1 className="text-sm font-medium">Playground</h1>
          <p className="text-xs text-pretty text-muted-foreground">
            The toolbelt in other projects: their icon library and their theme.
            The bar, its tools and the page all follow.
          </p>
        </div>
        <Controls options={options} set={set} />
      </aside>
      <div className="md:pl-72">
        <AnnouncementBar />
        <Landing />
      </div>
      <PlaygroundToolbelt display={options.display} />
    </>
  )
}
