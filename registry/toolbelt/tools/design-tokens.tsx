"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { IconPlaceholder } from "@/components/icon-placeholder"

import { cn } from "@/lib/utils"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/registry/toolbelt/primitives/collapsible"
import { Field, FieldLabel } from "@/registry/toolbelt/primitives/field"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/toolbelt/primitives/select"
import { ScrollArea } from "@/registry/toolbelt/primitives/scroll-area"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/registry/toolbelt/primitives/tabs"
import { Toggle } from "@/registry/toolbelt/primitives/toggle"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/registry/toolbelt/primitives/toggle-group"
import { usePersistedState } from "@/registry/toolbelt/state/use-persisted-state"
import {
  TOOLBELT_FRAME_ATTRIBUTE,
  TOOLBELT_UI_ATTRIBUTE,
  ToolbeltInfo,
  ToolbeltTip,
  ToolbeltTool,
  useToolbelt,
  type ToolDisplay,
} from "@/registry/toolbelt/toolbar/toolbelt"

/**
 * The Design tokens tool: the theme's tokens as the current mode resolves
 * them, with a switch between light and dark. Colours are read from the
 * page's stylesheets, so tokens you add show up without touching this file;
 * radius and type are the Tailwind scale, rendered and measured. Inspect
 * picks an element on the page and shows the tokens it uses.
 */

/** Rules a shadcn theme declares its tokens in */
const THEME_SELECTORS = new Set([":root", ".light", ".dark"])

/**
 * Tailwind's own variables, which `@layer theme` declares on `:root` too.
 * They're the palette and scale, not the project's tokens
 */
const TAILWIND_LAYER = "theme"

// Tokens are grouped by their first word; the rest are surface and text
const GROUPS: Record<string, string> = {
  chart: "Chart",
  sidebar: "Sidebar",
}
const OTHER = "Surface and text"

/** Every custom property the theme rules declare, in source order */
function themeTokenNames(doc: Document = document) {
  const names = new Set<string>()
  // The document's own rule classes: a framed page's rules aren't
  // instances of this window's
  const view = (doc.defaultView ?? window) as typeof window
  const visit = (rules: CSSRuleList) => {
    for (const rule of Array.from(rules)) {
      if (rule instanceof view.CSSStyleRule) {
        const selectors = rule.selectorText.split(",").map((s) => s.trim())
        if (!selectors.some((selector) => THEME_SELECTORS.has(selector))) {
          continue
        }
        for (const name of Array.from(rule.style)) {
          if (name.startsWith("--") && !name.startsWith("--tw-")) {
            names.add(name)
          }
        }
      } else if (
        rule instanceof view.CSSLayerBlockRule &&
        rule.name === TAILWIND_LAYER
      ) {
        continue
      } else if ("cssRules" in rule) {
        visit((rule as CSSGroupingRule).cssRules)
      }
    }
  }
  for (const sheet of Array.from(doc.styleSheets)) {
    try {
      visit(sheet.cssRules)
    } catch {
      // A cross-origin sheet: not the project's
    }
  }
  return [...names]
}

type ColorToken = {
  name: string
  value: string
  /** Its `-foreground` partner, drawn on it */
  foreground?: { name: string; value: string }
}

/** The partner a token's text is set in: `--x-foreground`, or for the page `--foreground` */
const foregroundOf = (name: string) =>
  name === "--background" ? "--foreground" : `${name}-foreground`

/**
 * The colour tokens as `doc` resolves them: this page, or the Viewport
 * tool's framed page, which can be in another mode
 */
function readColorTokens(doc: Document = document) {
  const view = doc.defaultView ?? window
  const computed = view.getComputedStyle(doc.documentElement)
  const values = new Map<string, string>()
  for (const name of themeTokenNames(doc)) {
    const value = computed.getPropertyValue(name).trim()
    if (value && CSS.supports("color", value)) values.set(name, value)
  }
  const groups = new Map<string, ColorToken[]>([[OTHER, []]])
  for (const [name, value] of values) {
    const partner = foregroundOf(name)
    const foreground = values.has(partner)
      ? { name: partner, value: values.get(partner)! }
      : undefined
    const group = GROUPS[name.slice(2).split("-")[0]] ?? OTHER
    groups.set(group, [
      ...(groups.get(group) ?? []),
      { name, value, foreground },
    ])
  }
  return [...groups].filter(([, tokens]) => tokens.length > 0)
}

let colorCanvas: CanvasRenderingContext2D | null = null

/**
 * A colour as 8-bit sRGB and alpha. From its exact OKLCH where the browser
 * gives it, since painting a translucent colour loses most of its channels;
 * otherwise by painting it, which reads any CSS colour the browser does
 */
function toRgb(color: string) {
  const exact = readOklch(color)
  if (exact) return [...oklchToRgb(exact.lch), exact.alpha]
  colorCanvas ??= document
    .createElement("canvas")
    .getContext("2d", { willReadFrequently: true })
  if (!colorCanvas) return null
  colorCanvas.clearRect(0, 0, 1, 1)
  colorCanvas.fillStyle = color
  colorCanvas.fillRect(0, 0, 1, 1)
  const [r, g, b, a] = colorCanvas.getImageData(0, 0, 1, 1).data
  return [r, g, b, a / 255]
}

/** WCAG 2 relative luminance */
const luminance = ([r, g, b]: number[]) => {
  const linear = (channel: number) => {
    const c = channel / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
}

/** WCAG 2 contrast ratio between two colours, from 1 to 21 */
function contrast(a: string, b: string) {
  const ra = toRgb(a)
  const rb = toRgb(b)
  if (!ra || !rb) return null
  const [light, dark] = [luminance(ra), luminance(rb)].sort((x, y) => y - x)
  return (light + 0.05) / (dark + 0.05)
}

/** The page's mode, as shadcn themes set it: a `dark` class on <html> */
const isDark = () => document.documentElement.classList.contains("dark")

function subscribeToMode(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  })
  return () => observer.disconnect()
}

function useClassMode() {
  return React.useSyncExternalStore(
    subscribeToMode,
    () => (isDark() ? "dark" : "light"),
    () => "light"
  )
}

/**
 * Sets the `dark` class on the page, and on the Viewport tool's framed page,
 * which has a document of its own
 */
function applyClassMode(mode: string) {
  const frame = document.querySelector<HTMLIFrameElement>(
    `iframe[${TOOLBELT_FRAME_ATTRIBUTE}]`
  )
  for (const doc of [document, frame?.contentDocument]) {
    if (!doc) continue
    doc.documentElement.classList.toggle("dark", mode === "dark")
    doc.documentElement.style.colorScheme = mode
  }
}

type ModeProps = {
  /**
   * The current mode, when something else owns it, such as next-themes'
   * `resolvedTheme`. Without it, the tool reads the `dark` class on <html>
   */
  mode?: string
  /**
   * Called to change the mode, such as next-themes' `setTheme`. Without it,
   * the tool sets the `dark` class itself, which a theme library may undo
   */
  onModeChange?: (mode: string) => void
}

function useMode({ mode, onModeChange }: ModeProps) {
  const classMode = useClassMode()
  return [mode ?? classMode, onModeChange ?? applyClassMode] as const
}

/** How a token is copied */
type CopyFormat = "name" | "var" | "oklch" | "hex" | "rgb" | "hsl"

const COPY_FORMATS: { value: CopyFormat; label: string }[] = [
  { value: "name", label: "Token" },
  { value: "var", label: "var()" },
  { value: "oklch", label: "OKLCH" },
  { value: "hex", label: "Hex" },
  { value: "rgb", label: "RGB" },
  { value: "hsl", label: "HSL" },
]

/** Rounded, without trailing zeros */
const round = (value: number, places: number) => Number(value.toFixed(places))

const alphaPart = (alpha: number) => (alpha < 1 ? ` / ${round(alpha, 3)}` : "")

/** OKLCH from 8-bit sRGB, for browsers without relative colour syntax */
function rgbToOklch([r, g, b]: number[]) {
  const linear = (channel: number) => {
    const c = channel / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  const [R, G, B] = [linear(r), linear(g), linear(b)]
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B)
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B)
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B)
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const Bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return [
    L,
    Math.hypot(A, Bb),
    ((Math.atan2(Bb, A) * 180) / Math.PI + 360) % 360,
  ]
}

let probe: HTMLSpanElement | null = null

/**
 * A colour's OKLCH and alpha, as the browser converts it with relative colour
 * syntax: exact, and out of sRGB too. Null where that syntax isn't supported
 */
function readOklch(color: string) {
  const relative = `oklch(from ${color} l c h / alpha)`
  if (!CSS.supports("color", relative)) return null
  probe ??= Object.assign(document.createElement("span"), { hidden: true })
  if (!probe.isConnected) document.body.append(probe)
  probe.style.color = relative
  const match = getComputedStyle(probe).color.match(/^oklch\((.+)\)$/)
  if (!match) return null
  const [channels, alpha] = match[1].split("/").map((part) => part.trim())
  return {
    lch: channels
      .split(/\s+/)
      .map((value) => (value === "none" ? 0 : parseFloat(value))),
    alpha: alpha === undefined ? 1 : parseFloat(alpha),
  }
}

/** 8-bit sRGB from OKLCH, clamped into sRGB */
function oklchToRgb([L, C, H]: number[]) {
  const a = C * Math.cos((H * Math.PI) / 180)
  const b = C * Math.sin((H * Math.PI) / 180)
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  const linear = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
  return linear.map((channel) => {
    const c = Math.min(1, Math.max(0, channel))
    const gamma = c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055
    return Math.round(gamma * 255)
  })
}

/** A colour in OKLCH: exact where the browser converts it, else from sRGB */
function toOklch(color: string) {
  const exact = readOklch(color)
  let lch = exact?.lch
  let alpha = exact?.alpha ?? 1
  if (!lch) {
    const rgb = toRgb(color)
    if (!rgb) return color
    lch = rgbToOklch(rgb)
    alpha = rgb[3]
  }
  const [l, c, h] = lch
  // Without chroma the hue means nothing, so it's written 0
  return `oklch(${round(l, 3)} ${round(c, 3)} ${c < 0.0005 ? 0 : round(h, 2)}${alphaPart(alpha)})`
}

const hexByte = (value: number) => value.toString(16).padStart(2, "0")

function rgbToHsl([r, g, b]: number[]) {
  const [R, G, B] = [r / 255, g / 255, b / 255]
  const max = Math.max(R, G, B)
  const min = Math.min(R, G, B)
  const l = (max + min) / 2
  const d = max - min
  if (d === 0) return [0, 0, l]
  const s = d / (1 - Math.abs(2 * l - 1))
  const h =
    max === R
      ? ((G - B) / d + 6) % 6
      : max === G
        ? (B - R) / d + 2
        : (R - G) / d + 4
  return [h * 60, s, l]
}

/** A token as it's copied in a format */
function formatToken(
  token: { name: string; value: string },
  format: CopyFormat
) {
  if (format === "name") return token.name
  if (format === "var") return `var(${token.name})`
  if (format === "oklch") return toOklch(token.value)
  const rgba = toRgb(token.value)
  if (!rgba) return token.value
  const [r, g, b, a] = rgba
  if (format === "hex") {
    return `#${hexByte(r)}${hexByte(g)}${hexByte(b)}${a < 1 ? hexByte(Math.round(a * 255)) : ""}`
  }
  if (format === "rgb") return `rgb(${r} ${g} ${b}${alphaPart(a)})`
  const [h, sat, l] = rgbToHsl(rgba)
  return `hsl(${round(h, 1)} ${round(sat * 100, 1)}% ${round(l * 100, 1)}%${alphaPart(a)})`
}

/** How long a token is hovered before its tooltip shows */
const TOKEN_TIP_DELAY_MS = 700

/** How long a row says it was copied */
const COPIED_MS = 1500

function ColorRow({
  token,
  format,
}: {
  token: ColorToken
  format: CopyFormat
}) {
  const [copied, setCopied] = React.useState(false)
  React.useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), COPIED_MS)
    return () => clearTimeout(timer)
  }, [copied])

  const text = formatToken(token, format)
  // A name says nothing about the colour, so the row shows it in OKLCH
  const shown =
    format === "name" || format === "var" ? formatToken(token, "oklch") : text
  const ratio = token.foreground
    ? contrast(token.foreground.value, token.value)
    : null

  return (
    // Its own, longer delay: the list is long and scrolls
    <ToolbeltTip content={`Copy ${text}`} delay={TOKEN_TIP_DELAY_MS}>
      <button
        type="button"
        onClick={() =>
          navigator.clipboard.writeText(text).then(
            () => setCopied(true),
            (error: unknown) =>
              console.error("toolbelt: copying a token failed", error)
          )
        }
        className="flex min-w-0 items-center gap-2 rounded-md p-1 text-left outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50"
      >
        <span
          className="flex size-7 shrink-0 items-center justify-center rounded-sm text-xs font-medium ring-1 ring-foreground/15"
          style={{ background: token.value, color: token.foreground?.value }}
        >
          {token.foreground && "Aa"}
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-mono text-xs">
            {token.name.slice(2)}
          </span>
          <span className="truncate font-mono text-[0.625rem] text-muted-foreground">
            {shown}
          </span>
        </span>
        {copied ? (
          <span
            role="status"
            className="flex shrink-0 items-center gap-1 text-[0.625rem] text-foreground"
          >
            <IconPlaceholder
              lucide="CheckIcon"
              tabler="IconCheck"
              hugeicons="Tick02Icon"
              phosphor="CheckIcon"
              remixicon="RiCheckLine"
              className="size-3"
            />
            Copied
          </span>
        ) : (
          ratio !== null && (
            <span
              className={cn(
                "shrink-0 font-mono text-[0.625rem] tabular-nums",
                ratio < 4.5 ? "text-destructive" : "text-muted-foreground"
              )}
            >
              {ratio.toFixed(1)}:1
            </span>
          )
        )}
      </button>
    </ToolbeltTip>
  )
}

function Colors() {
  const { storageKey } = useToolbelt()
  const [format, setFormat] = usePersistedState<CopyFormat>(
    `${storageKey}:tokens-copy-format`,
    "name"
  )
  // The sections closed, remembered; each is open until it's closed
  const [closed, setClosed] = usePersistedState<string[]>(
    `${storageKey}:tokens-closed-groups`,
    []
  )
  const groups = readColorTokens()
  if (groups.length === 0) {
    return (
      <p className="text-xs text-muted-foreground">
        No colour tokens on <code>:root</code> or <code>.dark</code>.
      </p>
    )
  }
  return (
    <div className="flex flex-col gap-4">
      <Field orientation="horizontal" className="gap-3">
        <FieldLabel className="flex-1 text-xs font-normal">Copy as</FieldLabel>
        <Select
          items={COPY_FORMATS}
          value={format}
          onValueChange={(next) => next && setFormat(next as CopyFormat)}
        >
          <SelectTrigger size="sm" className="w-28 text-xs">
            <SelectValue />
          </SelectTrigger>
          {/* Marked as the toolbelt's, though it renders outside the window */}
          <SelectContent
            {...{ [TOOLBELT_UI_ATTRIBUTE]: "" }}
            alignItemWithTrigger={false}
            align="end"
          >
            <SelectGroup>
              {COPY_FORMATS.map((option) => (
                <SelectItem
                  key={option.value}
                  value={option.value}
                  className="text-xs"
                >
                  {option.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>
      {groups.map(([group, tokens]) => (
        <Collapsible
          key={group}
          open={!closed.includes(group)}
          onOpenChange={(open) =>
            setClosed((previous) =>
              open
                ? previous.filter((name) => name !== group)
                : [...previous, group]
            )
          }
          className="flex flex-col gap-1"
        >
          <h3 className="flex items-center gap-1.5 text-xs font-medium">
            <CollapsibleTrigger className="group/trigger -ml-0.5 flex items-center gap-1 rounded-sm outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50">
              <IconPlaceholder
                lucide="ChevronRightIcon"
                tabler="IconChevronRight"
                hugeicons="ArrowRight01Icon"
                phosphor="CaretRightIcon"
                remixicon="RiArrowRightSLine"
                className="size-3.5 text-muted-foreground transition-transform group-data-panel-open/trigger:rotate-90 motion-reduce:transition-none"
              />
              {group}
              <span className="font-normal text-muted-foreground tabular-nums">
                {tokens.length}
              </span>
            </CollapsibleTrigger>
            {group === OTHER && (
              <ToolbeltInfo>
                <p>
                  A token with a <code>-foreground</code> partner shows
                  &ldquo;Aa&rdquo; in it, and their contrast ratio.
                </p>
                <p>
                  Under 4.5:1, WCAG AA&apos;s floor for body text, it&apos;s
                  red.
                </p>
                <p>Click a token to copy it, as picked above.</p>
              </ToolbeltInfo>
            )}
          </h3>
          <CollapsibleContent className="grid grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] gap-1">
            {tokens.map((token) => (
              <ColorRow key={token.name} token={token} format={format} />
            ))}
          </CollapsibleContent>
        </Collapsible>
      ))}
    </div>
  )
}

// Literal class names, so the project's Tailwind generates them
const RADII = [
  { name: "sm", className: "rounded-sm" },
  { name: "md", className: "rounded-md" },
  { name: "lg", className: "rounded-lg" },
  { name: "xl", className: "rounded-xl" },
  { name: "2xl", className: "rounded-2xl" },
  { name: "3xl", className: "rounded-3xl" },
  { name: "4xl", className: "rounded-4xl" },
]

const FONTS = [
  { name: "sans", className: "font-sans" },
  { name: "heading", className: "font-heading" },
  { name: "mono", className: "font-mono" },
]

const TYPE_SCALE = [
  { name: "xs", className: "text-xs" },
  { name: "sm", className: "text-sm" },
  { name: "base", className: "text-base" },
  { name: "lg", className: "text-lg" },
  { name: "xl", className: "text-xl" },
  { name: "2xl", className: "text-2xl" },
  { name: "3xl", className: "text-3xl" },
  { name: "4xl", className: "text-4xl" },
]

/** A sample's computed style, read once it's rendered */
function useMeasured<T>(read: (style: CSSStyleDeclaration) => T) {
  const ref = React.useRef<HTMLElement>(null)
  const [value, setValue] = React.useState<T | null>(null)
  const latestRead = React.useRef(read)
  React.useLayoutEffect(() => {
    latestRead.current = read
  })
  React.useLayoutEffect(() => {
    if (ref.current) setValue(latestRead.current(getComputedStyle(ref.current)))
  }, [])
  return [ref, value] as const
}

const px = (value: string) => `${Math.round(parseFloat(value) * 100) / 100}px`

function RadiusSample({
  name,
  className,
}: {
  name: string
  className: string
}) {
  const [ref, radius] = useMeasured((style) => px(style.borderTopLeftRadius))
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div
        ref={ref as React.RefObject<HTMLDivElement>}
        className={cn(
          "size-12 border border-foreground/25 bg-muted",
          className
        )}
      />
      <span className="font-mono text-xs">{name}</span>
      <span className="font-mono text-[0.625rem] text-muted-foreground">
        {radius ?? "…"}
      </span>
    </div>
  )
}

function Radius() {
  const base = getComputedStyle(document.documentElement)
    .getPropertyValue("--radius")
    .trim()
  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-muted-foreground">
        <code className="text-foreground">--radius</code> {base || "isn't set"}
      </p>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(4rem,1fr))] gap-3">
        {RADII.map((radius) => (
          <RadiusSample key={radius.name} {...radius} />
        ))}
      </div>
    </div>
  )
}

/** A family's first name, as the browser reads `font-family` */
const firstFamily = (family: string) =>
  family
    .split(",")[0]
    .trim()
    .replace(/^["']|["']$/g, "")

function FontSample({ name, className }: { name: string; className: string }) {
  const [ref, family] = useMeasured((style) => firstFamily(style.fontFamily))
  return (
    <div className="flex items-baseline gap-3 border-b py-2 last:border-b-0">
      <span
        ref={ref as React.RefObject<HTMLSpanElement>}
        className={cn("text-2xl", className)}
      >
        Aa
      </span>
      <span className="font-mono text-xs">{name}</span>
      <span className="ml-auto truncate text-xs text-muted-foreground">
        {family ?? "…"}
      </span>
    </div>
  )
}

function TypeSample({ name, className }: { name: string; className: string }) {
  const [ref, size] = useMeasured(
    (style) => `${px(style.fontSize)} / ${px(style.lineHeight)}`
  )
  return (
    <div className="flex items-baseline gap-3">
      <span
        ref={ref as React.RefObject<HTMLSpanElement>}
        className={cn("truncate", className)}
      >
        The quick fox
      </span>
      <span className="ml-auto shrink-0 font-mono text-xs">{name}</span>
      <span className="w-24 shrink-0 text-right font-mono text-[0.625rem] text-muted-foreground">
        {size ?? "…"}
      </span>
    </div>
  )
}

// Literal class names, so the project's Tailwind generates them
const WEIGHTS = [
  { name: "thin", className: "font-thin", weight: 100 },
  { name: "extralight", className: "font-extralight", weight: 200 },
  { name: "light", className: "font-light", weight: 300 },
  { name: "normal", className: "font-normal", weight: 400 },
  { name: "medium", className: "font-medium", weight: 500 },
  { name: "semibold", className: "font-semibold", weight: 600 },
  { name: "bold", className: "font-bold", weight: 700 },
  { name: "extrabold", className: "font-extrabold", weight: 800 },
  { name: "black", className: "font-black", weight: 900 },
]

/** A @font-face weight, "400" or a variable font's "100 900", as a range */
function weightRange(weight: string) {
  const named: Record<string, number> = { normal: 400, bold: 700 }
  const [min, max = min] = weight
    .split(/\s+/)
    .map((part) => named[part] ?? Number(part))
  return [min, max]
}

/**
 * Whether the page's fonts include a weight of a family, so it isn't
 * synthesized from another. Null for a family with no @font-face, such as a
 * system font, where the page can't tell
 */
function hasWeight(family: string, weight: number) {
  let declared = false
  for (const face of document.fonts) {
    if (firstFamily(face.family) !== family) continue
    declared = true
    const [min, max] = weightRange(face.weight)
    if (weight >= min && weight <= max) return true
  }
  return declared ? false : null
}

/** Every weight, drawn in one family */
function WeightList({ className }: { className: string }) {
  const [ref, family] = useMeasured((style) => firstFamily(style.fontFamily))
  return (
    <div
      ref={ref as React.RefObject<HTMLDivElement>}
      className={cn("flex flex-col gap-2", className)}
    >
      {WEIGHTS.map((step) => (
        <div key={step.name} className="flex items-baseline gap-3">
          <span className={cn("truncate text-base", step.className)}>
            The quick fox
          </span>
          <span className="ml-auto shrink-0 font-sans text-xs font-normal">
            {step.name}
          </span>
          <span className="w-24 shrink-0 text-right font-mono text-[0.625rem] font-normal text-muted-foreground">
            {family && hasWeight(family, step.weight) === false
              ? `${step.weight} synthesized`
              : step.weight}
          </span>
        </div>
      ))}
    </div>
  )
}

function Weights() {
  const [family, setFamily] = React.useState(FONTS[0].name)
  const font = FONTS.find((f) => f.name === family) ?? FONTS[0]
  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-center gap-1.5">
        <h3 className="text-xs font-medium">Weights</h3>
        <ToolbeltInfo>
          <p>Every weight, in the family picked.</p>
          <p>
            &ldquo;Synthesized&rdquo; weights aren&apos;t in the page&apos;s
            font files, so the browser fakes them from another weight.
          </p>
        </ToolbeltInfo>
        <ToggleGroup
          aria-label="Family"
          variant="outline"
          size="sm"
          spacing={0}
          value={[family]}
          onValueChange={([next]) => next && setFamily(next)}
          className="ml-auto"
        >
          {FONTS.map((option) => (
            <ToggleGroupItem
              key={option.name}
              value={option.name}
              className="h-6 px-1.5 text-xs"
            >
              {option.name}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      {/* Keyed on the family, so its name is measured again */}
      <WeightList key={font.name} className={font.className} />
    </section>
  )
}

function Type() {
  return (
    <div className="flex flex-col gap-4">
      <section className="flex flex-col">
        <h3 className="text-xs font-medium">Families</h3>
        {FONTS.map((font) => (
          <FontSample key={font.name} {...font} />
        ))}
      </section>
      <Weights />
      <section className="flex flex-col gap-2">
        <h3 className="text-xs font-medium">Scale</h3>
        {TYPE_SCALE.map((step) => (
          <TypeSample key={step.name} {...step} />
        ))}
      </section>
    </div>
  )
}

/** The Viewport tool's framed page, which has a document of its own */
const framedPage = () =>
  document.querySelector<HTMLIFrameElement>(
    `iframe[${TOOLBELT_FRAME_ATTRIBUTE}]`
  )

/**
 * Whether a node can be inspected: an element on the page, not the
 * toolbelt's own UI, nor the frame the Viewport tool shows the page in,
 * whose page is inspected instead. Duck-typed, since an element in the
 * frame isn't an instance of this window's `Element`
 */
const isInspectable = (node: EventTarget | null): node is Element =>
  node !== null &&
  typeof (node as Element).closest === "function" &&
  (node as Element).closest(`[${TOOLBELT_UI_ATTRIBUTE}]`) === null &&
  !(node as Element).matches(`iframe[${TOOLBELT_FRAME_ATTRIBUTE}]`)

/**
 * Where an element is on this page. One in the framed page is offset by
 * the frame and scaled as the frame is
 */
function pageRect(element: Element) {
  const rect = element.getBoundingClientRect()
  const view = element.ownerDocument.defaultView
  const frame =
    view && view !== window
      ? (view.frameElement as HTMLIFrameElement | null)
      : null
  if (!frame) return rect
  const box = frame.getBoundingClientRect()
  const scale = box.width / frame.offsetWidth || 1
  return new DOMRect(
    box.left + rect.left * scale,
    box.top + rect.top * scale,
    rect.width * scale,
    rect.height * scale
  )
}

type InspectToken = ColorToken & { rgb: number[] | null }

/** Every colour token in `doc`, flat, with its sRGB to match colours against */
const readInspectTokens = (doc: Document): InspectToken[] =>
  readColorTokens(doc)
    .flatMap(([, tokens]) => tokens)
    .map((token) => ({ ...token, rgb: toRgb(token.value) }))

/**
 * The radius, text size and font tokens, as the browser resolves them.
 * Measured from their classes, as the Radius and Type tabs are, since a
 * Tailwind theme inlines the values and needn't declare the variables
 */
function readScaleTokens() {
  const probe = document.createElement("div")
  probe.style.cssText = "position:absolute;visibility:hidden"
  document.body.append(probe)
  const measure = (
    scale: { name: string; className: string }[],
    prefix: string,
    property: string
  ) =>
    scale.map(({ name, className }) => {
      probe.className = className
      return {
        name: `--${prefix}-${name}`,
        value: getComputedStyle(probe).getPropertyValue(property),
      }
    })
  const scales = {
    radius: measure(RADII, "radius", "border-top-left-radius"),
    text: measure(TYPE_SCALE, "text", "font-size"),
    font: measure(FONTS, "font", "font-family"),
  }
  probe.remove()
  return scales
}

type ScaleTokens = ReturnType<typeof readScaleTokens>

/**
 * The token a utility class on the element names, such as `--primary` for
 * `bg-primary/80`, so a colour two tokens share is put down to the right one
 */
function classToken(element: Element, prefix: string) {
  for (const name of Array.from(element.classList)) {
    if (name.includes(":")) continue
    const match = name.match(
      new RegExp(`^${prefix}-([a-z0-9-]+?)(?:/[\\d.]+)?$`)
    )
    if (match) return `--${match[1]}`
  }
  return undefined
}

/**
 * The colour token a colour is: one whose colour it is, at the token's
 * alpha or less, as `bg-primary/80` is. The class's token where it fits
 */
function colorToken(color: string, tokens: InspectToken[], hint?: string) {
  const rgb = toRgb(color)
  if (!rgb) return null
  const matches = tokens.flatMap((token) => {
    if (!token.rgb || !token.rgb[3]) return []
    if ([0, 1, 2].some((i) => Math.abs(token.rgb![i] - rgb[i]) > 2)) return []
    const opacity = rgb[3] / token.rgb[3]
    if (opacity > 1.01) return []
    return [{ name: token.name, opacity: opacity < 0.99 ? opacity : null }]
  })
  return matches.find((match) => match.name === hint) ?? matches[0] ?? null
}

/** The colour behind an element: its own, or the nearest one under it */
function backgroundBehind(element: Element) {
  const view = element.ownerDocument.defaultView ?? window
  for (let node: Element | null = element; node; node = node.parentElement) {
    const color = view.getComputedStyle(node).backgroundColor
    const rgb = toRgb(color)
    if (rgb && rgb[3] > 0) return color
  }
  return view.getComputedStyle(element.ownerDocument.body).backgroundColor
}

/** The element as the browser's inspector names it */
function describeElement(element: Element) {
  const classes = Array.from(element.classList)
  return (
    element.tagName.toLowerCase() +
    (element.id ? `#${element.id}` : "") +
    classes
      .slice(0, 3)
      .map((name) => `.${name}`)
      .join("") +
    (classes.length > 3 ? "…" : "")
  )
}

type InspectedRow = {
  label: string
  /** A sample of the value: a swatch, a corner, a letter */
  preview: React.ReactNode
  token: string | null
  value: string
  contrast?: number | null
}

const SWATCH = "size-4 shrink-0 rounded-sm ring-1 ring-foreground/15 ring-inset"

function colorRow(
  label: string,
  color: string,
  tokens: InspectToken[],
  hint?: string
): InspectedRow {
  const match = colorToken(color, tokens, hint)
  return {
    label,
    preview: <span className={SWATCH} style={{ background: color }} />,
    token: match
      ? match.name +
        (match.opacity === null ? "" : ` / ${Math.round(match.opacity * 100)}%`)
      : null,
    value: toOklch(color),
  }
}

/** The element's colours, corners and type, each with its token */
function inspectElement(
  element: Element,
  tokens: InspectToken[],
  scales: ScaleTokens
) {
  const view = element.ownerDocument.defaultView ?? window
  const style = view.getComputedStyle(element)
  const rows: InspectedRow[] = []
  const visible = (color: string) => (toRgb(color)?.[3] ?? 0) > 0

  if (visible(style.backgroundColor)) {
    rows.push(
      colorRow(
        "Background",
        style.backgroundColor,
        tokens,
        classToken(element, "bg")
      )
    )
  }
  const text = colorRow(
    "Text",
    style.color,
    tokens,
    classToken(element, "text")
  )
  text.contrast = contrast(style.color, backgroundBehind(element))
  rows.push(text)
  if (
    parseFloat(style.borderTopWidth) > 0 &&
    style.borderTopStyle !== "none" &&
    visible(style.borderTopColor)
  ) {
    rows.push(
      colorRow(
        "Border",
        style.borderTopColor,
        tokens,
        classToken(element, "border")
      )
    )
  }

  const radius = style.borderTopLeftRadius
  if (parseFloat(radius) > 0) {
    const hint = classToken(element, "rounded")?.replace("--", "--radius-")
    const matches = scales.radius.filter((token) => token.value === radius)
    rows.push({
      label: "Radius",
      preview: (
        <span
          className="size-4 shrink-0 border-t-2 border-l-2 border-foreground/50"
          style={{ borderTopLeftRadius: Math.min(parseFloat(radius), 12) }}
        />
      ),
      token:
        (matches.find((token) => token.name === hint) ?? matches[0])?.name ??
        null,
      value: radius,
    })
  }

  const size = scales.text.find((token) => token.value === style.fontSize)
  const family = scales.font.find((token) => token.value === style.fontFamily)
  rows.push({
    label: "Font",
    preview: (
      <span
        className="w-4 shrink-0 text-center text-xs leading-none text-foreground"
        style={{ fontFamily: style.fontFamily, fontWeight: style.fontWeight }}
      >
        Aa
      </span>
    ),
    token: [size?.name, family?.name].filter(Boolean).join(" · ") || null,
    value: `${px(style.fontSize)} ${style.fontWeight}`,
  })
  return rows
}

/** Room kept between the card and the element or the page's edge */
const INSPECT_GAP = 8

/**
 * Picks an element on the page, or in the Viewport tool's frame, as the
 * browser's inspector does: the one under the pointer is outlined, with a
 * card of its colours, corners and type and the token behind each. A click
 * keeps that element until another is clicked; Escape stops. Clicks on the
 * page don't reach it while inspecting
 */
function ElementInspector({ onStop }: { onStop: () => void }) {
  const [target, setTarget] = React.useState<Element | null>(null)
  const [pinned, setPinned] = React.useState(false)
  const pinnedRef = React.useRef(false)
  const box = React.useRef<HTMLDivElement>(null)
  const card = React.useRef<HTMLDivElement>(null)
  // Read once a mode for each document an element is inspected in: the
  // panel keys the inspector on the mode, and a framed page can be in
  // another mode than this one
  const [tokensByDocument] = React.useState(
    () => new Map<Document, InspectToken[]>()
  )
  const [scales] = React.useState(readScaleTokens)
  const stop = React.useEffectEvent(onStop)

  React.useEffect(() => {
    const docs = [document, framedPage()?.contentDocument].filter(
      (doc): doc is Document => !!doc
    )
    const onMove = (e: PointerEvent) => {
      if (!pinnedRef.current && isInspectable(e.target)) setTarget(e.target)
    }
    // The page's own handlers never hear a press while inspecting
    const onPress = (e: Event) => {
      if (!isInspectable(e.target)) return
      e.preventDefault()
      e.stopPropagation()
      if (e.type !== "click") return
      pinnedRef.current = true
      setPinned(true)
      setTarget(e.target)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") stop()
    }
    const presses = [
      "pointerdown",
      "mousedown",
      "pointerup",
      "mouseup",
      "click",
    ]
    const cursors = docs.map((doc) => {
      const style = doc.createElement("style")
      style.textContent = `*:not([${TOOLBELT_UI_ATTRIBUTE}], [${TOOLBELT_UI_ATTRIBUTE}] *) { cursor: crosshair !important }`
      doc.head.append(style)
      return style
    })
    for (const doc of docs) {
      doc.addEventListener("pointermove", onMove, true)
      doc.addEventListener("keydown", onKeyDown, true)
      for (const type of presses) doc.addEventListener(type, onPress, true)
    }
    return () => {
      for (const style of cursors) style.remove()
      for (const doc of docs) {
        doc.removeEventListener("pointermove", onMove, true)
        doc.removeEventListener("keydown", onKeyDown, true)
        for (const type of presses) {
          doc.removeEventListener(type, onPress, true)
        }
      }
    }
  }, [])

  // Follows the element every frame, as it scrolls, moves or resizes
  React.useEffect(() => {
    if (!target) return
    let frame = 0
    const place = () => {
      const outline = box.current
      const details = card.current
      if (outline && details && target.isConnected) {
        const rect = pageRect(target)
        Object.assign(outline.style, {
          left: `${rect.left}px`,
          top: `${rect.top}px`,
          width: `${rect.width}px`,
          height: `${rect.height}px`,
        })
        // Under the element, or over it where there's no room, or inside
        const { offsetWidth: width, offsetHeight: height } = details
        let top = rect.bottom + INSPECT_GAP
        if (top + height > innerHeight - INSPECT_GAP) {
          top = rect.top - INSPECT_GAP - height
        }
        if (top < INSPECT_GAP) {
          top = Math.min(
            innerHeight - height - INSPECT_GAP,
            Math.max(INSPECT_GAP, rect.top + INSPECT_GAP)
          )
        }
        const left = Math.min(
          Math.max(INSPECT_GAP, rect.left),
          innerWidth - width - INSPECT_GAP
        )
        details.style.translate = `${left}px ${top}px`
      }
      frame = requestAnimationFrame(place)
    }
    place()
    return () => cancelAnimationFrame(frame)
  }, [target])

  const rows = React.useMemo(() => {
    if (!target) return null
    const doc = target.ownerDocument
    let tokens = tokensByDocument.get(doc)
    if (!tokens) {
      tokens = readInspectTokens(doc)
      tokensByDocument.set(doc, tokens)
    }
    return inspectElement(target, tokens, scales)
  }, [target, tokensByDocument, scales])
  const rect = target?.getBoundingClientRect()

  return createPortal(
    <div
      {...{ [TOOLBELT_UI_ATTRIBUTE]: "" }}
      className="pointer-events-none fixed inset-0 z-[2147483646]"
    >
      {target && rows && rect && (
        <>
          <div ref={box} className="fixed bg-ring/15 outline-1 outline-ring" />
          <div
            ref={card}
            className="fixed top-0 left-0 flex w-72 flex-col gap-1.5 rounded-lg border bg-popover p-2.5 text-popover-foreground shadow-lg"
          >
            <div className="flex items-baseline justify-between gap-3">
              <span className="truncate font-mono text-[0.625rem] text-foreground">
                {describeElement(target)}
              </span>
              <span className="shrink-0 font-mono text-[0.625rem] text-muted-foreground tabular-nums">
                {Math.round(rect.width)} × {Math.round(rect.height)}
              </span>
            </div>
            <div className="flex flex-col">
              {rows.map((row) => (
                <div
                  key={row.label}
                  className="flex min-w-0 items-center gap-2 py-1 text-xs"
                >
                  <span className="w-16 shrink-0 text-muted-foreground">
                    {row.label}
                  </span>
                  {row.preview}
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span
                      className={cn(
                        "truncate font-mono text-[0.625rem]",
                        row.token ? "text-foreground" : "text-muted-foreground"
                      )}
                    >
                      {row.token
                        ? row.token.slice(2).replace(" · --", " · ")
                        : "no token"}
                    </span>
                    <span className="truncate font-mono text-[0.625rem] text-muted-foreground">
                      {row.value}
                    </span>
                  </span>
                  {row.contrast != null && (
                    <span
                      className={cn(
                        "shrink-0 font-mono text-[0.625rem] tabular-nums",
                        row.contrast < 4.5
                          ? "text-destructive"
                          : "text-muted-foreground"
                      )}
                    >
                      {row.contrast.toFixed(1)}:1
                    </span>
                  )}
                </div>
              ))}
            </div>
            <span className="text-[0.625rem] text-muted-foreground/70">
              {pinned
                ? "Click another element, or Esc to stop"
                : "Click to keep this one, Esc to stop"}
            </span>
          </div>
        </>
      )}
    </div>,
    document.body
  )
}

/** A tab's body, scrolling under the tabs, which stay put */
function TokensTab({
  value,
  children,
}: {
  value: string
  children: React.ReactNode
}) {
  return (
    <TabsContent value={value} className="flex min-h-0 flex-col">
      <ScrollArea className="min-h-0 flex-1">
        <div className="p-3">{children}</div>
      </ScrollArea>
    </TabsContent>
  )
}

type InspectProps = {
  /**
   * Whether the page is being inspected, when something outside the panel
   * owns it, as the tool does, so inspecting goes on once its window closes.
   * Without it, the panel inspects for as long as it's open
   */
  inspecting?: boolean
  onInspectingChange?: (inspecting: boolean) => void
}

/**
 * The tokens, by kind, under a light and dark switch, and a way to inspect
 * an element on the page for the tokens it uses
 */
function DesignTokensPanel({
  inspecting: ownerInspecting,
  onInspectingChange,
  ...props
}: ModeProps & InspectProps) {
  const [mode, setMode] = useMode(props)
  const [ownInspecting, setOwnInspecting] = React.useState(false)
  const owned = ownerInspecting === undefined
  const inspecting = ownerInspecting ?? ownInspecting
  const setInspecting = onInspectingChange ?? setOwnInspecting
  return (
    <Tabs defaultValue="colors" className="min-h-0 flex-1 gap-0">
      {/* The list fills the header, so the active tab's line sits on its border */}
      <div className="flex h-10 shrink-0 items-center justify-between gap-2 border-b px-3">
        <TabsList variant="line" className="h-full!">
          <TabsTrigger value="colors" className="text-xs">
            Colors
          </TabsTrigger>
          <TabsTrigger value="radius" className="text-xs">
            Radius
          </TabsTrigger>
          <TabsTrigger value="type" className="text-xs">
            Type
          </TabsTrigger>
        </TabsList>
        <div className="flex items-center gap-1.5">
          <ToolbeltTip content="Inspect an element on the page">
            <Toggle
              variant="outline"
              size="sm"
              aria-label="Inspect"
              pressed={inspecting}
              onPressedChange={setInspecting}
              className="h-6 min-w-6 px-1.5"
            >
              <IconPlaceholder
                lucide="CrosshairIcon"
                tabler="IconCrosshair"
                hugeicons="CrosshairIcon"
                phosphor="CrosshairIcon"
                remixicon="RiCrosshair2Line"
              />
            </Toggle>
          </ToolbeltTip>
          <ToggleGroup
            aria-label="Mode"
            variant="outline"
            size="sm"
            spacing={0}
            value={[mode]}
            onValueChange={([next]) => next && setMode(next)}
          >
            <ToggleGroupItem
              value="light"
              aria-label="Light"
              className="h-6 min-w-6 px-1.5"
            >
              <IconPlaceholder
                lucide="SunIcon"
                tabler="IconSun"
                hugeicons="Sun03Icon"
                phosphor="SunIcon"
                remixicon="RiSunLine"
              />
            </ToggleGroupItem>
            <ToggleGroupItem
              value="dark"
              aria-label="Dark"
              className="h-6 min-w-6 px-1.5"
            >
              <IconPlaceholder
                lucide="MoonIcon"
                tabler="IconMoon"
                hugeicons="Moon02Icon"
                phosphor="MoonIcon"
                remixicon="RiMoonLine"
              />
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
      </div>
      {/* Keyed on the mode too, so the tokens are read again */}
      {owned && inspecting && (
        <ElementInspector
          key={`inspect-${mode}`}
          onStop={() => setInspecting(false)}
        />
      )}
      {/* Keyed on the mode, so every token and sample is read again */}
      <div key={mode} className="flex min-h-0 flex-1 flex-col">
        <TokensTab value="colors">
          <Colors />
        </TokensTab>
        <TokensTab value="radius">
          <Radius />
        </TokensTab>
        <TokensTab value="type">
          <Type />
        </TokensTab>
      </div>
    </Tabs>
  )
}

/** The page's mode in the bar */
function DesignTokensReadout(props: ModeProps) {
  const [mode] = useMode(props)
  return <>{mode}</>
}

/**
 * The Design tokens tool for the toolbelt's bar. Pass `mode` and
 * `onModeChange` if a theme library owns the mode, such as next-themes'
 * `resolvedTheme` and `setTheme`. Inspecting goes on once its window
 * closes, with a dot on its button, until Escape or the toggle stops it
 */
function DesignTokensTool({
  id = "tokens",
  label = "Tokens",
  icon = (
    <IconPlaceholder
      lucide="SwatchBookIcon"
      tabler="IconPalette"
      hugeicons="SwatchIcon"
      phosphor="SwatchesIcon"
      remixicon="RiPaletteLine"
    />
  ),
  display = "window",
  ...modeProps
}: ModeProps & {
  id?: string
  label?: string
  icon?: React.ReactNode
  /** In a draggable window, or a popover off its button */
  display?: ToolDisplay
}) {
  const [mode] = useMode(modeProps)
  const [inspecting, setInspecting] = React.useState(false)
  return (
    <>
      <ToolbeltTool
        id={id}
        label={label}
        icon={icon}
        display={display}
        width={440}
        height={520}
        active={inspecting}
      >
        <DesignTokensPanel
          {...modeProps}
          inspecting={inspecting}
          onInspectingChange={setInspecting}
        />
      </ToolbeltTool>
      {/* Outside the window, so it goes on once the window closes; keyed on
          the mode, so the tokens are read again */}
      {inspecting && (
        <ElementInspector key={mode} onStop={() => setInspecting(false)} />
      )}
    </>
  )
}

export { DesignTokensTool, DesignTokensPanel, DesignTokensReadout }
