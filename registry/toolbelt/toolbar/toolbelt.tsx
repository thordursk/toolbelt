"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import { IconPlaceholder } from "@/components/icon-placeholder"

import { cn } from "@/lib/utils"
import { Button } from "@/registry/toolbelt/primitives/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/registry/toolbelt/primitives/dropdown-menu"
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/registry/toolbelt/primitives/hover-card"
import {
  Popover,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/toolbelt/primitives/popover"
import { Kbd } from "@/registry/toolbelt/primitives/kbd"
import { ScrollArea } from "@/registry/toolbelt/primitives/scroll-area"
import { Separator } from "@/registry/toolbelt/primitives/separator"
import { Toggle } from "@/registry/toolbelt/primitives/toggle"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/registry/toolbelt/primitives/tooltip"
import {
  clearPersistedState,
  usePersistedState,
} from "@/registry/toolbelt/state/use-persisted-state"
import { useWindowSize } from "@/registry/toolbelt/state/use-window-size"

const DOCK_SIZE = 44

const DOCK_INSET = 12

const BAR_SIZE = DOCK_SIZE + DOCK_INSET

const RESERVED_SIZE = DOCK_SIZE + DOCK_INSET * 2

const TOOL_LENGTH = 32

const DOCK_GAP = 4

const SEPARATOR_SIZE = 1

const TITLE_HEIGHT = 32
const TITLE_WIDTH = 128

const GEOMETRY = {
  dock: DOCK_SIZE,
  inset: DOCK_INSET,
  bar: BAR_SIZE,
  reserved: RESERVED_SIZE,
  tool: TOOL_LENGTH,
  gap: DOCK_GAP,
  separator: SEPARATOR_SIZE,
  title: TITLE_HEIGHT,
}

/**
 * Marks an iframe showing the app inside the toolbelt, such as the Viewport
 * tool's. The page in it renders no toolbelt of its own.
 */
const FRAME_ATTRIBUTE = "data-toolbelt-frame"

/**
 * Marks the toolbelt's own UI on the page: the bar, its windows, popovers,
 * tooltips and notices. Tools that look at the page, such as Screenshot,
 * leave it out with `isToolbeltUi`
 */
const UI_ATTRIBUTE = "data-toolbelt-ui"
const ui = { [UI_ATTRIBUTE]: "" }

const NO_MOTION_CSS = `[${UI_ATTRIBUTE}], [${UI_ATTRIBUTE}] * { transition: none !important; }
:is([${UI_ATTRIBUTE}], [${UI_ATTRIBUTE}] *):is([data-open], [data-closed], [data-starting-style], [data-ending-style]) { animation: none !important; }`

const GEOMETRY_CSS = `[${UI_ATTRIBUTE}] { ${Object.entries(GEOMETRY)
  .map(([name, px]) => `--toolbelt-${name}: ${px}px;`)
  .join(" ")} }`

const isToolbeltUi = (node: Node) =>
  node instanceof Element && node.closest(`[${UI_ATTRIBUTE}]`) !== null

/**
 * The corners of the dock's triggers, from the theme's `--radius`: 12px at
 * shadcn's 0.625rem, square at 0. Where the browser draws corner shapes, a
 * squircle, like an app icon; a rounded square elsewhere. A length, not a
 * percentage, so a wide readout's ends match a square button's
 */
const TRIGGER_SHAPE =
  "rounded-[calc(var(--radius,0.625rem)*1.2)] supports-[corner-shape:squircle]:rounded-[calc(var(--radius,0.625rem)*1.6)] supports-[corner-shape:squircle]:[corner-shape:squircle]"

const DOCK_SHAPE =
  "rounded-[calc(var(--radius,0.625rem)*1.8)] supports-[corner-shape:squircle]:rounded-[calc(var(--radius,0.625rem)*2.2)] supports-[corner-shape:squircle]:[corner-shape:squircle]"

const WINDOW_GAP = 8

const RESIZE_HANDLE = 16

const TOOLTIP_DELAY_MS = 400

export const HIDDEN_NOTICE_MS = 6000

type ToolbeltPosition = "bottom" | "top" | "left" | "right"

type ToolbeltSettings = {
  position: ToolbeltPosition
  /** Pad the page so the bar never covers it, rather than lying over it */
  reserveSpace: boolean
  hiddenReadouts: string[]
  /**
   * Ids of the readouts in the order the bar shows them. Readouts not in it
   * follow, in the order they're rendered
   */
  readoutOrder: string[]
  hiddenTools: string[]
  /**
   * Ids of the tools in the order the bar shows them. Tools not in it follow,
   * in the order they're rendered
   */
  toolOrder: string[]
}

const DEFAULT_SETTINGS: ToolbeltSettings = {
  position: "bottom",
  reserveSpace: false,
  hiddenReadouts: [],
  readoutOrder: [],
  hiddenTools: [],
  toolOrder: [],
}

type Side = "top" | "bottom" | "left" | "right"

const POPUP_SIDE: Record<ToolbeltPosition, Side> = {
  bottom: "top",
  top: "bottom",
  left: "right",
  right: "left",
}

const isVertical = (position: ToolbeltPosition) =>
  position === "left" || position === "right"

type Size = { width: number; height: number }

const spaceBeside = (position: ToolbeltPosition, page: Size): Size =>
  isVertical(position)
    ? { width: page.width - BAR_SIZE, height: page.height }
    : { width: page.width, height: page.height - BAR_SIZE }

const spaceOffset = (position: ToolbeltPosition) => ({
  x: position === "left" ? BAR_SIZE : 0,
  y: position === "top" ? BAR_SIZE : 0,
})

type Position = { x: number; y: number }

type ToolPlacement = "trigger" | "top-center"

/**
 * How a tool shows its content: in a draggable window that stays open, or in
 * a popover off its button that closes when you click away
 */
type ToolDisplay = "window" | "popover"

type ToolConfig = {
  display: ToolDisplay
  width: number
  height: number
  placement: ToolPlacement
}

const TOOL_SIZE: Record<ToolDisplay, { width: number; height: number }> = {
  window: { width: 400, height: 480 },
  popover: { width: 320, height: 480 },
}

type ToolbeltToolInfo = {
  id: string
  label: string
  icon: React.ReactNode
  /** Changing the page, which earns it a dot */
  active: boolean
  shown: boolean
}

type ToolbeltReadoutInfo = {
  /** Its `id`, or the tool it opens */
  id: string
  label: string
  /** The tool it opens, whose icon the settings show beside it */
  tool?: string
  /** Shown in the bar, rather than hidden in the settings, whether or not its tool is */
  shown: boolean
}

type ToolbeltContextValue = {
  storageKey: string
  settings: ToolbeltSettings
  updateSettings: (changes: Partial<ToolbeltSettings>) => void
  /** Back to the defaults, those given to Toolbelt included */
  resetSettings: () => void
  popupSide: Side
  /** Open windows, least-recently-focused first: also their stacking order */
  openTools: string[]
  /** The tool whose popover is open; only one is at a time */
  openPopover: string | null
  openedAt: Partial<Record<string, Position>>
  windowLayer: HTMLDivElement | null
  /** Every tool rendered in the bar, shown or hidden, in the bar's order */
  tools: ToolbeltToolInfo[]
  /** Lists a tool in the settings; returns its removal */
  registerTool: (
    id: string,
    info: Omit<ToolbeltToolInfo, "id" | "shown">
  ) => () => void
  updateTool: (id: string, info: Omit<ToolbeltToolInfo, "id" | "shown">) => void
  /** How a tool's window or popover opens, read when it's opened */
  configureTool: (id: string, config: ToolConfig) => void
  /** Every readout in the bar, shown or hidden, in the bar's order */
  readouts: ToolbeltReadoutInfo[]
  /** Lists the bar's readouts in the settings, in the order rendered */
  listReadouts: (
    readouts: Pick<ToolbeltReadoutInfo, "id" | "label" | "tool">[]
  ) => void
  isToolShown: (id: string) => boolean
  isOpen: (id: string) => boolean
  open: (id: string, trigger?: Element | null) => void
  close: (id: string, pressedOutside?: boolean) => void
  toggle: (id: string, trigger?: Element | null) => void
  focus: (id: string) => void
  /** Closes every window and forgets where they were dragged to */
  resetWindows: () => void
  hide: () => void
}

const ToolbeltContext = React.createContext<ToolbeltContextValue | null>(null)

/** The toolbelt's state, for custom parts and tools: settings, and tools by id */
function useToolbelt() {
  const context = React.useContext(ToolbeltContext)
  if (!context) throw new Error("useToolbelt must be used within <Toolbelt>")
  return context
}

/**
 * The page beside the bar, which windows and tools such as Viewport lay out
 * in. Null on the server and while hydrating
 */
function useToolbeltSpace() {
  const { settings } = useToolbelt()
  const page = useWindowSize()
  return page && spaceBeside(settings.position, page)
}

export const isMacPlatform = () => /Mac|iPhone|iPad/.test(navigator.userAgent)
export const isToggleShortcut = (e: KeyboardEvent) =>
  (isMacPlatform() ? e.metaKey && !e.ctrlKey : e.ctrlKey && !e.metaKey) &&
  !e.shiftKey &&
  !e.altKey &&
  e.code === "Period"

const noSubscription = () => () => {}

function useToggleShortcutLabel() {
  const isMac = React.useSyncExternalStore(
    noSubscription,
    isMacPlatform,
    () => false
  )
  return isMac ? "⌘." : "Ctrl+."
}

const along = (start: number, size: number, length: number, room: number) =>
  Math.max(
    WINDOW_GAP,
    Math.min(start + size / 2 - length / 2, room - length - WINDOW_GAP)
  )

function besideTrigger(
  trigger: Element,
  { width, height }: ToolConfig,
  position: ToolbeltPosition
): Position {
  const space = spaceBeside(position, {
    width: window.innerWidth,
    height: window.innerHeight,
  })
  const offset = spaceOffset(position)
  const rect = trigger.getBoundingClientRect()
  const x = along(rect.left - offset.x, rect.width, width, space.width)
  const y = along(rect.top - offset.y, rect.height, height, space.height)
  switch (position) {
    case "bottom":
      return { x, y: Math.max(0, space.height - height - WINDOW_GAP) }
    case "top":
      return { x, y: WINDOW_GAP }
    case "left":
      return { x: WINDOW_GAP, y }
    case "right":
      return { x: Math.max(0, space.width - width - WINDOW_GAP), y }
  }
}

const STEP_ASIDE: Record<
  ToolbeltPosition,
  { along: Position; away: (size: Size) => Position }
> = {
  bottom: {
    along: { x: TITLE_WIDTH, y: 0 },
    away: ({ height }) => ({ x: 0, y: -(height + WINDOW_GAP) }),
  },
  top: {
    along: { x: 0, y: TITLE_HEIGHT },
    away: () => ({ x: TITLE_WIDTH, y: 0 }),
  },
  left: {
    along: { x: 0, y: TITLE_HEIGHT },
    away: () => ({ x: TITLE_WIDTH, y: 0 }),
  },
  right: {
    along: { x: 0, y: TITLE_HEIGHT },
    away: () => ({ x: -TITLE_WIDTH, y: 0 }),
  },
}

function clearOfOpenWindows(
  at: Position,
  size: Size,
  layer: HTMLElement | null,
  position: ToolbeltPosition
): Position {
  if (!layer) return at
  const origin = layer.getBoundingClientRect()
  const titles = Array.from(
    layer.querySelectorAll("[data-slot=toolbelt-window]"),
    (element) => {
      const rect = element.getBoundingClientRect()
      return {
        x: rect.left - origin.left,
        y: rect.top - origin.top,
        width: Math.min(rect.width, TITLE_WIDTH),
      }
    }
  )
  const covers = ({ x, y }: Position) =>
    titles.some(
      (title) =>
        x < title.x + title.width &&
        x + size.width > title.x &&
        y < title.y + TITLE_HEIGHT &&
        y + size.height > title.y
    )
  const fits = ({ x, y }: Position) =>
    x >= 0 &&
    y >= 0 &&
    x + size.width <= origin.width - WINDOW_GAP + 1 &&
    y + size.height <= origin.height - WINDOW_GAP + 1
  const { along, away } = STEP_ASIDE[position]
  const row = away(size)
  for (let r = 0; r <= titles.length; r++) {
    for (let n = 0; n <= titles.length; n++) {
      for (const sign of n === 0 ? [0] : [1, -1]) {
        const spot = {
          x: at.x + r * row.x + sign * n * along.x,
          y: at.y + r * row.y + sign * n * along.y,
        }
        if (fits(spot) && !covers(spot)) return spot
      }
    }
  }
  return at
}

function topCenter({ width }: ToolConfig, position: ToolbeltPosition) {
  const space = spaceBeside(position, {
    width: window.innerWidth,
    height: window.innerHeight,
  })
  return {
    x: Math.max(WINDOW_GAP, (space.width - width) / 2),
    y: WINDOW_GAP,
  }
}

const clamp = ({ x, y }: Position, size: Size, space: Size) => ({
  x: Math.max(0, Math.min(x, space.width - size.width)),
  y: Math.max(0, Math.min(y, space.height - size.height)),
})

type ToolbeltTipProps = {
  content: React.ReactNode
  children: React.ReactElement
  /**
   * Its own delay in ms, for controls in a long list: it waits that long even
   * right after another tooltip, and closes when anything scrolls. Without
   * it, the tooltip shares the toolbelt's group, where neighbours open at once
   */
  delay?: number
}

/** A short tooltip on a control, opening away from the page's edge */
function ToolbeltTip(props: ToolbeltTipProps) {
  return props.delay === undefined ? (
    <GroupTip {...props} />
  ) : (
    <DelayedTip {...props} delay={props.delay} />
  )
}

function GroupTip({ content, children }: ToolbeltTipProps) {
  const side = React.useContext(ToolbeltContext)?.popupSide
  return (
    <Tooltip>
      <TooltipTrigger render={children} />
      <TooltipContent side={side} {...ui}>
        {content}
      </TooltipContent>
    </Tooltip>
  )
}

function DelayedTip({
  content,
  children,
  delay,
}: ToolbeltTipProps & { delay: number }) {
  const side = React.useContext(ToolbeltContext)?.popupSide
  const [open, setOpen] = React.useState(false)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  const cancel = React.useCallback(() => clearTimeout(timer.current), [])

  React.useEffect(() => {
    const onScroll = () => {
      cancel()
      setOpen(false)
    }
    window.addEventListener("scroll", onScroll, true)
    return () => {
      cancel()
      window.removeEventListener("scroll", onScroll, true)
    }
  }, [cancel])

  return (
    <Tooltip
      open={open}
      onOpenChange={(next, { reason }) => {
        cancel()
        if (next && reason === "trigger-hover") {
          timer.current = setTimeout(() => setOpen(true), delay)
        } else setOpen(next)
      }}
    >
      <TooltipTrigger
        delay={0}
        onPointerLeave={cancel}
        onPointerDown={cancel}
        render={children}
      />
      <TooltipContent side={side} {...ui}>
        {content}
      </TooltipContent>
    </Tooltip>
  )
}

/**
 * An info icon that explains something on hover or focus, so tool windows and
 * settings can show values and controls rather than prose
 */
function ToolbeltInfo({
  label = "More information",
  className,
  children,
}: {
  label?: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <HoverCard>
      <HoverCardTrigger
        delay={150}
        render={
          <button
            type="button"
            aria-label={label}
            data-slot="toolbelt-info"
            className={cn(
              "inline-flex shrink-0 text-muted-foreground outline-none hover:text-foreground focus-visible:text-foreground",
              className
            )}
          />
        }
      >
        <IconPlaceholder
          lucide="InfoIcon"
          tabler="IconInfoCircle"
          hugeicons="InformationCircleIcon"
          phosphor="InfoIcon"
          remixicon="RiInformationLine"
          className="size-3"
        />
      </HoverCardTrigger>
      <HoverCardContent
        {...ui}
        className="flex w-60 flex-col gap-1.5 text-xs leading-relaxed"
      >
        {children}
      </HoverCardContent>
    </HoverCard>
  )
}

const isInToolbeltFrame = () =>
  window.frameElement?.hasAttribute(FRAME_ATTRIBUTE) ?? false

type ToolbeltProps = {
  /** Prefix for everything the toolbelt keeps in localStorage */
  storageKey?: string
  /** Settings until they're changed, and what resetting goes back to */
  defaultSettings?: Partial<ToolbeltSettings>
  children: React.ReactNode
}

/**
 * The root: holds the settings, which tools are open, where their windows are
 * and whether the toolbelt is hidden, all remembered in localStorage under
 * `storageKey`. Compose the bar inside it.
 */
function Toolbelt(props: ToolbeltProps) {
  const inFrame = React.useSyncExternalStore(
    noSubscription,
    isInToolbeltFrame,
    () => false
  )
  return inFrame ? <InFrame /> : <ToolbeltRoot {...props} />
}

const FRAME_HIDDEN_INDICATORS = [
  { host: "nextjs-portal", selector: "#devtools-indicator" },
]

const FRAME_INDICATOR_CHECK_MS = 5000

const warnIndicatorMissing = (host: string, selector: string) =>
  console.warn(
    `toolbelt: found <${host}> in a toolbelt frame but no ${selector} in it, so the framed page may show a second dev indicator. The framework's overlay markup may have changed; update FRAME_HIDDEN_INDICATORS in toolbelt.tsx.`
  )

function InFrame() {
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!isToggleShortcut(e)) return
      e.preventDefault()
      window.parent.document.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: e.key,
          code: e.code,
          metaKey: e.metaKey,
          ctrlKey: e.ctrlKey,
          shiftKey: e.shiftKey,
        })
      )
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [])

  React.useEffect(() => {
    const styled = new WeakSet<ShadowRoot>()
    const warned = new Set<string>()
    const checks: ReturnType<typeof setTimeout>[] = []
    const check = (root: ShadowRoot, host: string, selector: string) => {
      if (warned.has(host) || root.querySelector(selector)) return
      warned.add(host)
      warnIndicatorMissing(host, selector)
    }
    const hide = () => {
      for (const { host, selector } of FRAME_HIDDEN_INDICATORS) {
        for (const element of document.querySelectorAll(host)) {
          const root = element.shadowRoot
          if (!root || styled.has(root)) continue
          const sheet = new CSSStyleSheet()
          sheet.replaceSync(`${selector} { display: none !important; }`)
          root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet]
          styled.add(root)
          if (process.env.NODE_ENV !== "production") {
            checks.push(
              setTimeout(
                () => check(root, host, selector),
                FRAME_INDICATOR_CHECK_MS
              )
            )
          }
        }
      }
    }
    hide()
    const observer = new MutationObserver(hide)
    observer.observe(document.body, { childList: true })
    return () => {
      observer.disconnect()
      checks.forEach(clearTimeout)
    }
  }, [])

  return null
}

/**
 * The toolbelt's backdrop, for room it takes from the page: muted, under a
 * dot grid, so it reads as the toolbelt's rather than the page's. Put the
 * class and the style on an element that fills that room. The dots are the
 * border colour in dark mode, and darker in light mode, where the border
 * colour all but vanishes against the muted fill
 */
const BACKDROP_CLASS =
  "bg-muted [--toolbelt-dot:color-mix(in_oklch,var(--foreground)_18%,transparent)] dark:[--toolbelt-dot:var(--border)]"
const BACKDROP_STYLE: React.CSSProperties = {
  backgroundImage:
    "radial-gradient(circle, var(--toolbelt-dot) 1px, transparent 1.5px)",
  backgroundSize: "20px 20px",
  backgroundPosition: "center",
}

const RESERVED_STRIP: Record<ToolbeltPosition, string> = {
  bottom: "inset-x-0 bottom-0 h-(--toolbelt-reserved) border-t",
  top: "inset-x-0 top-0 h-(--toolbelt-reserved) border-b",
  left: "inset-y-0 left-0 w-(--toolbelt-reserved) border-r",
  right: "inset-y-0 right-0 w-(--toolbelt-reserved) border-l",
}

const LAYER_INSET: Record<ToolbeltPosition, string> = {
  bottom: "inset-x-0 top-0 bottom-(--toolbelt-bar)",
  top: "inset-x-0 top-(--toolbelt-bar) bottom-0",
  left: "inset-y-0 right-0 left-(--toolbelt-bar)",
  right: "inset-y-0 right-(--toolbelt-bar) left-0",
}

const BODY_PADDING = {
  bottom: "paddingBottom",
  top: "paddingTop",
  left: "paddingLeft",
  right: "paddingRight",
} as const satisfies Record<ToolbeltPosition, keyof CSSStyleDeclaration>

function ToolbeltRoot({
  storageKey = "toolbelt",
  defaultSettings,
  children,
}: ToolbeltProps) {
  const [storedSettings, setStoredSettings] = usePersistedState<
    Partial<ToolbeltSettings>
  >(`${storageKey}:settings`, {})
  const settings = {
    ...DEFAULT_SETTINGS,
    ...defaultSettings,
    ...storedSettings,
  }
  const [openTools, setOpenTools] = usePersistedState<string[]>(
    `${storageKey}:open-tools`,
    []
  )
  const [openedAt, setOpenedAt] = usePersistedState<
    Partial<Record<string, Position>>
  >(`${storageKey}:opened-at`, {})
  const [hidden, setHidden] = usePersistedState(`${storageKey}:hidden`, false)
  const [hiddenNotice, setHiddenNotice] = React.useState(false)
  const [windowLayer, setWindowLayer] = React.useState<HTMLDivElement | null>(
    null
  )
  const [openPopover, setOpenPopover] = React.useState<string | null>(null)
  const closedByPressOutside = React.useRef<string | null>(null)
  const [registered, setRegistered] = React.useState<
    Omit<ToolbeltToolInfo, "shown">[]
  >([])
  const toolConfigs = React.useRef(new Map<string, ToolConfig>())
  const shortcutLabel = useToggleShortcutLabel()

  const registerTool = React.useCallback(
    (id: string, info: Omit<ToolbeltToolInfo, "id" | "shown">) => {
      setRegistered((previous) =>
        previous.some((tool) => tool.id === id)
          ? previous.map((tool) => (tool.id === id ? { id, ...info } : tool))
          : [...previous, { id, ...info }]
      )
      return () =>
        setRegistered((previous) => previous.filter((tool) => tool.id !== id))
    },
    []
  )

  const updateTool = React.useCallback(
    (id: string, info: Omit<ToolbeltToolInfo, "id" | "shown">) =>
      setRegistered((previous) =>
        previous.some(
          (tool) =>
            tool.id === id &&
            (tool.label !== info.label ||
              tool.icon !== info.icon ||
              tool.active !== info.active)
        )
          ? previous.map((tool) => (tool.id === id ? { id, ...info } : tool))
          : previous
      ),
    []
  )

  const [listedReadouts, setListedReadouts] = React.useState<
    Pick<ToolbeltReadoutInfo, "id" | "label" | "tool">[]
  >([])
  const listReadouts = React.useCallback(
    (next: Pick<ToolbeltReadoutInfo, "id" | "label" | "tool">[]) =>
      setListedReadouts((previous) =>
        JSON.stringify(previous) === JSON.stringify(next) ? previous : next
      ),
    []
  )

  const configureTool = React.useCallback((id: string, config: ToolConfig) => {
    toolConfigs.current.set(id, config)
  }, [])

  const isToolShown = (id: string) => !settings.hiddenTools.includes(id)

  const ordered = [
    ...settings.toolOrder.flatMap(
      (id) => registered.find((tool) => tool.id === id) ?? []
    ),
    ...registered.filter((tool) => !settings.toolOrder.includes(tool.id)),
  ]
  const tools = ordered.map((tool) => ({
    ...tool,
    shown: isToolShown(tool.id),
  }))

  const readouts = [
    ...settings.readoutOrder.flatMap(
      (id) => listedReadouts.find((readout) => readout.id === id) ?? []
    ),
    ...listedReadouts.filter(
      (readout) => !settings.readoutOrder.includes(readout.id)
    ),
  ].map((readout) => ({
    ...readout,
    shown: !settings.hiddenReadouts.includes(readout.id),
  }))

  const isPopover = (id: string) =>
    toolConfigs.current.get(id)?.display === "popover"

  const isOpen = (id: string) => openTools.includes(id) || openPopover === id

  const focus = (id: string) => {
    if (openTools[openTools.length - 1] === id) return
    setOpenTools((previous) => [...previous.filter((t) => t !== id), id])
  }

  const close = (id: string, pressedOutside = false) => {
    if (openPopover === id) {
      if (pressedOutside) closedByPressOutside.current = id
      setOpenPopover(null)
    }
    setOpenTools((previous) => previous.filter((t) => t !== id))
  }

  React.useEffect(() => {
    const pressEnded = () => {
      closedByPressOutside.current = null
    }
    window.addEventListener("pointerdown", pressEnded, true)
    window.addEventListener("keydown", pressEnded, true)
    window.addEventListener("click", pressEnded)
    return () => {
      window.removeEventListener("pointerdown", pressEnded, true)
      window.removeEventListener("keydown", pressEnded, true)
      window.removeEventListener("click", pressEnded)
    }
  }, [])

  const open = (id: string, trigger?: Element | null) => {
    if (isPopover(id)) {
      if (closedByPressOutside.current === id) return
      setOpenPopover(id)
      return
    }
    const config = toolConfigs.current.get(id)
    if (config) {
      const at =
        config.placement === "top-center"
          ? topCenter(config, settings.position)
          : trigger
            ? besideTrigger(trigger, config, settings.position)
            : undefined
      if (at) {
        const spot = clearOfOpenWindows(
          at,
          config,
          windowLayer,
          settings.position
        )
        setOpenedAt((previous) => ({ ...previous, [id]: spot }))
      }
    }
    focus(id)
  }

  const toggle = (id: string, trigger?: Element | null) =>
    isOpen(id) ? close(id) : open(id, trigger)

  const resetWindows = () => {
    setOpenPopover(null)
    setOpenTools([])
    setOpenedAt({})
    clearPersistedState(`${storageKey}:window:`)
  }

  const hide = () => {
    setHidden(true)
    setHiddenNotice(true)
  }

  const show = () => {
    setHidden(false)
    setHiddenNotice(false)
  }

  React.useEffect(() => {
    if (!hiddenNotice) return
    const timer = setTimeout(() => setHiddenNotice(false), HIDDEN_NOTICE_MS)
    return () => clearTimeout(timer)
  }, [hiddenNotice])

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!isToggleShortcut(e)) return
      e.preventDefault()
      if (hidden) show()
      else hide()
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  })

  React.useLayoutEffect(() => {
    if (hidden || !settings.reserveSpace) return
    const side = BODY_PADDING[settings.position]
    const previous = document.body.style[side]
    document.body.style[side] = `${RESERVED_SIZE}px`
    return () => {
      document.body.style[side] = previous
    }
  }, [hidden, settings.reserveSpace, settings.position])

  const context: ToolbeltContextValue = {
    storageKey,
    settings,
    updateSettings: (changes) =>
      setStoredSettings((previous) => ({ ...previous, ...changes })),
    resetSettings: () => setStoredSettings({}),
    popupSide: POPUP_SIDE[settings.position],
    openTools,
    openPopover,
    openedAt,
    windowLayer,
    tools,
    registerTool,
    updateTool,
    configureTool,
    readouts,
    listReadouts,
    isToolShown,
    isOpen,
    open,
    close,
    toggle,
    focus,
    resetWindows,
    hide,
  }

  return (
    <ToolbeltContext value={context}>
      <style href="toolbelt-no-motion" precedence="default">
        {NO_MOTION_CSS}
      </style>
      <style href="toolbelt-geometry" precedence="default">
        {GEOMETRY_CSS}
      </style>
      <TooltipProvider delay={TOOLTIP_DELAY_MS}>
        {hidden ? (
          hiddenNotice && (
            <div
              role="status"
              data-slot="toolbelt-hidden-notice"
              {...ui}
              className="fixed right-(--toolbelt-inset) bottom-(--toolbelt-inset) z-50 flex items-center gap-2 rounded-lg border bg-popover py-1.5 pr-1.5 pl-3 text-xs text-popover-foreground shadow-lg"
            >
              Dev tools hidden
              <Kbd>{shortcutLabel}</Kbd>
              <Button size="xs" variant="outline" onClick={show}>
                Undo
              </Button>
            </div>
          )
        ) : (
          <>
            {settings.reserveSpace && (
              <div
                aria-hidden="true"
                data-slot="toolbelt-reserved-space"
                {...ui}
                className={cn(
                  "pointer-events-none fixed z-40",
                  BACKDROP_CLASS,
                  RESERVED_STRIP[settings.position]
                )}
                style={BACKDROP_STYLE}
              />
            )}
            <div
              ref={setWindowLayer}
              data-slot="toolbelt-window-layer"
              {...ui}
              className={cn(
                "pointer-events-none fixed z-50",
                LAYER_INSET[settings.position]
              )}
            />
            {children}
          </>
        )}
      </TooltipProvider>
    </ToolbeltContext>
  )
}

const BAR_POSITION: Record<ToolbeltPosition, string> = {
  bottom:
    "inset-x-(--toolbelt-inset) bottom-(--toolbelt-inset) mx-auto h-(--toolbelt-dock) w-fit max-w-[calc(100%-2*var(--toolbelt-inset))]",
  top: "inset-x-(--toolbelt-inset) top-(--toolbelt-inset) mx-auto h-(--toolbelt-dock) w-fit max-w-[calc(100%-2*var(--toolbelt-inset))]",
  left: "inset-y-(--toolbelt-inset) left-(--toolbelt-inset) my-auto h-fit max-h-[calc(100%-2*var(--toolbelt-inset))] w-(--toolbelt-dock) flex-col",
  right:
    "inset-y-(--toolbelt-inset) right-(--toolbelt-inset) my-auto h-fit max-h-[calc(100%-2*var(--toolbelt-inset))] w-(--toolbelt-dock) flex-col",
}

const DRAG_THRESHOLD = 4

function nearestEdge(x: number, y: number): ToolbeltPosition {
  const { clientWidth: width, clientHeight: height } = document.documentElement
  const distances: [ToolbeltPosition, number][] = [
    ["left", x],
    ["right", width - x],
    ["top", y],
    ["bottom", height - y],
  ]
  return distances.reduce((nearest, next) =>
    next[1] < nearest[1] ? next : nearest
  )[0]
}

const DROP_PREVIEW: Record<ToolbeltPosition, string> = {
  bottom:
    "inset-x-(--toolbelt-inset) bottom-(--toolbelt-inset) h-(--toolbelt-dock)",
  top: "inset-x-(--toolbelt-inset) top-(--toolbelt-inset) h-(--toolbelt-dock)",
  left: "inset-y-(--toolbelt-inset) left-(--toolbelt-inset) w-(--toolbelt-dock)",
  right:
    "inset-y-(--toolbelt-inset) right-(--toolbelt-inset) w-(--toolbelt-dock)",
}

const ARROW_EDGES: Record<string, ToolbeltPosition> = {
  ArrowUp: "top",
  ArrowDown: "bottom",
  ArrowLeft: "left",
  ArrowRight: "right",
}

const onControl = (target: EventTarget) =>
  target instanceof Element &&
  !target.closest("[data-slot=toolbelt-grip]") &&
  target.closest("button, a, input, select, textarea, [role=switch]") !== null

/**
 * The dock: a rounded bar floating off the edge of the page that the settings
 * put it at, as long as what's in it. Put readouts and tools in it.
 *
 * Drag it, by its grip or anywhere that isn't a control, to another edge: it
 * follows the pointer, the nearest edge lights up, and it lands there on
 * release. The grip's arrow keys do the same from the keyboard
 */
function ToolbeltBar({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  const { settings, updateSettings } = useToolbelt()
  const vertical = isVertical(settings.position)
  const press = React.useRef<{ x: number; y: number } | null>(null)
  const [drag, setDrag] = React.useState<{
    x: number
    y: number
    edge: ToolbeltPosition
  } | null>(null)

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.target as Node)) return
    if (e.button !== 0 || onControl(e.target)) return
    press.current = { x: e.clientX, y: e.clientY }
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = press.current
    if (!start) return
    const x = e.clientX - start.x
    const y = e.clientY - start.y
    if (!drag && Math.hypot(x, y) < DRAG_THRESHOLD) return
    setDrag({ x, y, edge: nearestEdge(e.clientX, e.clientY) })
  }

  const onPointerUp = () => {
    if (drag && drag.edge !== settings.position)
      updateSettings({ position: drag.edge })
    press.current = null
    setDrag(null)
  }

  return (
    <>
      {drag && (
        <div
          aria-hidden="true"
          data-slot="toolbelt-drop-preview"
          {...ui}
          className={cn(
            "pointer-events-none fixed z-50 border-2 border-dashed border-primary/40 bg-primary/5",
            DOCK_SHAPE,
            DROP_PREVIEW[drag.edge]
          )}
        />
      )}
      <div
        role="toolbar"
        aria-label="Developer tools"
        aria-orientation={vertical ? "vertical" : "horizontal"}
        data-slot="toolbelt-bar"
        {...ui}
        data-position={settings.position}
        data-dragging={drag ? "" : undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className={cn(
          "fixed z-50 flex touch-none items-center gap-(--toolbelt-gap) border bg-background/80 p-1.5 text-xs text-muted-foreground shadow-lg backdrop-blur-md select-none data-dragging:cursor-grabbing data-dragging:shadow-2xl",
          DOCK_SHAPE,
          BAR_POSITION[settings.position],
          className
        )}
        style={drag ? { translate: `${drag.x}px ${drag.y}px` } : undefined}
        {...props}
      >
        <ToolbeltTip content="Drag to another edge">
          <button
            type="button"
            data-slot="toolbelt-grip"
            aria-label="Move the developer tools to another edge, with the arrow keys"
            onKeyDown={(e) => {
              const edge = ARROW_EDGES[e.key]
              if (!edge) return
              e.preventDefault()
              if (edge !== settings.position) updateSettings({ position: edge })
            }}
            className={cn(
              "flex shrink-0 cursor-grab items-center justify-center rounded-md text-muted-foreground/60 outline-none hover:text-foreground focus-visible:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 active:cursor-grabbing [&_svg]:size-3.5",
              vertical ? "h-4 w-(--toolbelt-tool)" : "h-(--toolbelt-tool) w-4"
            )}
          >
            {vertical ? (
              <IconPlaceholder
                lucide="GripHorizontalIcon"
                tabler="IconGripHorizontal"
                hugeicons="DragDropHorizontalIcon"
                phosphor="DotsSixIcon"
                remixicon="RiMoreLine"
              />
            ) : (
              <IconPlaceholder
                lucide="GripVerticalIcon"
                tabler="IconGripVertical"
                hugeicons="DragDropVerticalIcon"
                phosphor="DotsSixVerticalIcon"
                remixicon="RiDraggable"
              />
            )}
          </button>
        </ToolbeltTip>
        <ToolbeltSeparator />
        {children}
      </div>
    </>
  )
}

function ToolbeltSeparator({
  className,
  ...props
}: React.ComponentProps<typeof Separator>) {
  const { settings } = useToolbelt()
  const vertical = isVertical(settings.position)
  return (
    <Separator
      orientation={vertical ? "horizontal" : "vertical"}
      data-slot="toolbelt-separator"
      className={cn(
        "data-[orientation=horizontal]:h-(--toolbelt-separator) data-[orientation=vertical]:w-(--toolbelt-separator)",
        vertical ? "mx-auto data-[orientation=horizontal]:w-4" : "my-2",
        className
      )}
      {...props}
    />
  )
}

function alongBar(element: Element, vertical: boolean) {
  const rect = element.getBoundingClientRect()
  const style = getComputedStyle(element)
  return vertical
    ? rect.height + parseFloat(style.marginTop) + parseFloat(style.marginBottom)
    : rect.width + parseFloat(style.marginLeft) + parseFloat(style.marginRight)
}

function barLength(bar: HTMLElement, vertical: boolean) {
  const style = getComputedStyle(bar)
  const page = vertical
    ? document.documentElement.clientHeight
    : document.documentElement.clientWidth
  const edges = vertical
    ? ["paddingTop", "paddingBottom", "borderTopWidth", "borderBottomWidth"]
    : ["paddingLeft", "paddingRight", "borderLeftWidth", "borderRightWidth"]
  return (
    page -
    DOCK_INSET * 2 -
    edges.reduce(
      (sum, edge) =>
        sum +
        (parseFloat(style[edge as keyof CSSStyleDeclaration] as string) || 0),
      0
    )
  )
}

const MORE_READOUTS_LENGTH = TOOL_LENGTH + SEPARATOR_SIZE + DOCK_GAP

const ReadoutsCardContext = React.createContext<{
  anchor: React.RefObject<HTMLElement | null>
  close: () => void
} | null>(null)

const isSeparator = (child: React.ReactNode) =>
  React.isValidElement(child) && child.type === ToolbeltSeparator

type ReadoutProps = { id?: string; tool?: string; label?: string }

const readoutId = ({ props }: React.ReactElement<ReadoutProps>) =>
  props.id ?? props.tool

const readoutElements = (children: React.ReactNode) =>
  React.Children.toArray(children).filter(
    (child): child is React.ReactElement<ReadoutProps> =>
      React.isValidElement(child) && !isSeparator(child)
  )

function shownReadouts(
  elements: React.ReactElement<ReadoutProps>[],
  settings: ToolbeltSettings
) {
  const rank = (element: React.ReactElement<ReadoutProps>) => {
    const id = readoutId(element)
    const saved = id === undefined ? -1 : settings.readoutOrder.indexOf(id)
    return saved === -1 ? Infinity : saved
  }
  const shown = elements
    .map((element, index) => ({ element, index }))
    .filter(({ element }) => {
      const id = readoutId(element)
      return id === undefined || !settings.hiddenReadouts.includes(id)
    })
    .sort((a, b) => rank(a.element) - rank(b.element) || a.index - b.index)
    .map(({ element }) => element)
  return shown.flatMap((element, index) =>
    index === 0
      ? [element]
      : [
          <ToolbeltSeparator key={`separator-${String(element.key)}`} />,
          element,
        ]
  )
}

/**
 * The live readouts at the start of the bar, and down a bar along the side.
 * Those that don't fit beside the tools go in a hover card behind a +N
 * button, so the tools stay reachable
 */
function ToolbeltReadouts({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  const { settings, popupSide, tools, listReadouts } = useToolbelt()
  const vertical = isVertical(settings.position)
  const elements = readoutElements(children)
  const items = shownReadouts(elements, settings)

  const listed = elements.flatMap((element) => {
    const id = readoutId(element)
    if (id === undefined) return []
    const { tool, label } = element.props
    return [
      {
        id,
        tool,
        label: label ?? tools.find((t) => t.id === tool)?.label ?? id,
      },
    ]
  })
  const listedKey = JSON.stringify(listed)
  React.useEffect(
    () => listReadouts(JSON.parse(listedKey)),
    [listReadouts, listedKey]
  )
  const list = React.useRef<HTMLDivElement>(null)
  const trigger = React.useRef<HTMLButtonElement>(null)
  const [cardOpen, setCardOpen] = React.useState(false)
  const lengths = React.useRef<number[]>([])
  const [fitting, setFitting] = React.useState({ count: -1, fit: Infinity })
  const fit = fitting.count === items.length ? fitting.fit : items.length
  const enabled = items.length > 0
  const latestItems = React.useRef(items)
  React.useLayoutEffect(() => {
    latestItems.current = items
  })
  const itemsKey = items
    .map((item) => (React.isValidElement(item) ? String(item.key) : ""))
    .join("|")

  React.useLayoutEffect(() => {
    const element = list.current
    const bar = element?.closest<HTMLElement>("[data-slot=toolbelt-bar]")
    if (!enabled || !element || !bar) return

    const measure = () => {
      const items = latestItems.current
      const count = items.length
      const wrappers = [...element.children].filter((child) =>
        child.matches("[data-slot=toolbelt-readouts-item]")
      )
      wrappers.forEach((wrapper, index) => {
        if (getComputedStyle(wrapper).display === "none") return
        lengths.current[index] = [...wrapper.children].reduce(
          (sum, child) => sum + alongBar(child, vertical),
          0
        )
      })
      lengths.current.length = count
      const gap = parseFloat(getComputedStyle(element).columnGap) || 0
      const total = (n: number) =>
        lengths.current.slice(0, n).reduce((sum, length) => sum + length, 0) +
        gap * Math.max(0, n - 1)
      element.dataset.length = String(total(count))

      const barStyle = getComputedStyle(bar)
      const barGap =
        parseFloat(vertical ? barStyle.rowGap : barStyle.columnGap) || 0
      const others = [...bar.children].filter(
        (child) =>
          child !== element && getComputedStyle(child).display !== "none"
      )
      const room =
        barLength(bar, vertical) -
        others.reduce((sum, child) => {
          const rect = child.getBoundingClientRect()
          return sum + (vertical ? rect.height : rect.width) + barGap
        }, 0)

      let next = count
      if (total(count) > room) {
        const left = room - MORE_READOUTS_LENGTH - gap * 2
        next = 0
        while (next < count && total(next + 1) <= left) next++
        while (next > 0 && isSeparator(items[next - 1])) next--
      }
      setFitting((previous) =>
        previous.count === count && previous.fit === next
          ? previous
          : { count, fit: next }
      )
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(bar)
    for (const child of bar.children)
      if (child !== element) observer.observe(child)
    for (const child of element.querySelectorAll(
      ":scope > [data-slot=toolbelt-readouts-item] > *"
    ))
      observer.observe(child)
    window.addEventListener("resize", measure)
    return () => {
      observer.disconnect()
      window.removeEventListener("resize", measure)
    }
  }, [enabled, vertical, itemsKey, fit])

  if (!enabled) return null
  const hidden = items.slice(fit).filter((item) => !isSeparator(item))

  return (
    <div
      ref={list}
      data-slot="toolbelt-readouts"
      className={cn(
        "flex items-center gap-(--toolbelt-gap) overflow-hidden whitespace-nowrap",
        isVertical(settings.position)
          ? "min-h-0 w-full [writing-mode:vertical-rl]"
          : "h-full min-w-0",
        className
      )}
      {...props}
    >
      {items.map((item, index) => (
        <div
          key={React.isValidElement(item) ? item.key : index}
          data-slot="toolbelt-readouts-item"
          className={index < fit ? "contents" : "hidden"}
        >
          {item}
        </div>
      ))}
      {hidden.length > 0 && (
        <>
          {fit > 0 && <ToolbeltSeparator />}
          <HoverCard open={cardOpen} onOpenChange={setCardOpen}>
            <HoverCardTrigger
              delay={150}
              closeDelay={200}
              render={
                <button
                  ref={trigger}
                  type="button"
                  aria-label={`${hidden.length} more readouts`}
                  data-slot="toolbelt-readouts-more"
                  onClick={() => setCardOpen(true)}
                  className={cn(
                    "flex shrink-0 items-center justify-center font-mono tabular-nums outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 data-popup-open:bg-muted data-popup-open:text-foreground",
                    TRIGGER_SHAPE,
                    vertical
                      ? "min-h-(--toolbelt-tool) w-(--toolbelt-tool) py-2"
                      : "h-(--toolbelt-tool) min-w-(--toolbelt-tool) px-2"
                  )}
                />
              }
            >
              +{hidden.length}
            </HoverCardTrigger>
            <HoverCardContent
              {...ui}
              side={popupSide}
              align="start"
              sideOffset={8}
              className="flex w-auto min-w-56 flex-col gap-0.5 p-1 text-xs text-muted-foreground"
            >
              <ReadoutsCardContext
                value={{ anchor: trigger, close: () => setCardOpen(false) }}
              >
                {hidden}
              </ReadoutsCardContext>
            </HoverCardContent>
          </HoverCard>
        </>
      )}
      {items.length > 0 && <ToolbeltSeparator />}
    </div>
  )
}

function useSteadyLength(vertical: boolean) {
  return React.useCallback(
    (element: HTMLElement | null) => {
      if (!element) return
      const property = vertical ? "minHeight" : "minWidth"
      element.style.minWidth = ""
      element.style.minHeight = ""
      let longest = 0
      const observer = new ResizeObserver(() => {
        const length = vertical ? element.offsetHeight : element.offsetWidth
        if (length <= longest) return
        longest = length
        element.style[property] = `${length}px`
      })
      observer.observe(element)
      return () => observer.disconnect()
    },
    [vertical]
  )
}

/**
 * A live value in the bar. With `tool`, clicking it opens that tool. In the
 * readouts' hover card it's a row, with its label beside it. In the bar it
 * never gets shorter, so the dock doesn't shift as its value changes
 */
function ToolbeltReadout({
  tool,
  label,
  className,
  children,
}: {
  id?: string
  /** Id of the tool to open, as given to its ToolbeltTool */
  tool?: string
  /** Tooltip, the accessible name when it opens a tool, and its name in the settings */
  label?: string
  className?: string
  children: React.ReactNode
}) {
  const { toggle, settings, isToolShown } = useToolbelt()
  const card = React.useContext(ReadoutsCardContext)
  const vertical = isVertical(settings.position)
  const opens = tool && isToolShown(tool)
  const steady = useSteadyLength(vertical)

  if (card) {
    const row = (
      <>
        {label && <span className="font-sans">{label}</span>}
        <span className="ml-auto flex items-center gap-2">{children}</span>
      </>
    )
    const rowClass =
      "flex h-7 shrink-0 items-center gap-4 rounded-md px-2 font-mono whitespace-nowrap tabular-nums"
    return opens ? (
      <button
        type="button"
        data-slot="toolbelt-readout"
        onClick={() => {
          card.close()
          toggle(tool, card.anchor.current)
        }}
        className={cn(
          rowClass,
          "outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50",
          className
        )}
      >
        {row}
      </button>
    ) : (
      <div data-slot="toolbelt-readout" className={cn(rowClass, className)}>
        {row}
      </div>
    )
  }

  const content = opens ? (
    <button
      ref={steady}
      type="button"
      data-slot="toolbelt-readout"
      aria-label={label}
      onClick={(e) => toggle(tool, e.currentTarget)}
      className={cn(
        "flex shrink-0 items-center gap-2 font-mono tabular-nums outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50",
        TRIGGER_SHAPE,
        vertical ? "w-(--toolbelt-tool) py-2" : "h-(--toolbelt-tool) px-2",
        className
      )}
    >
      {children}
    </button>
  ) : (
    <span
      ref={steady}
      data-slot="toolbelt-readout"
      className={cn(
        "flex shrink-0 items-center gap-2 font-mono tabular-nums",
        vertical ? "w-(--toolbelt-tool) py-2" : "h-(--toolbelt-tool) px-2",
        className
      )}
    >
      {children}
    </span>
  )
  return label ? <ToolbeltTip content={label}>{content}</ToolbeltTip> : content
}

const MORE_LENGTH = TOOL_LENGTH

const READOUTS_SHARE = 0.4

const LAID_OUT = "[data-slot=toolbelt-tool], [data-slot=toolbelt-more]"

type ToolsLayout = {
  overflow: string[]
}

function layoutTools(
  group: HTMLElement,
  bar: HTMLElement,
  tools: Pick<ToolbeltToolInfo, "id">[],
  vertical: boolean
): ToolsLayout {
  const along = (element: Element) => alongBar(element, vertical)
  const barStyle = getComputedStyle(bar)
  const groupStyle = getComputedStyle(group)
  const gap =
    parseFloat(vertical ? groupStyle.rowGap : groupStyle.columnGap) || 0
  const barGap =
    parseFloat(vertical ? barStyle.rowGap : barStyle.columnGap) || 0
  const length = barLength(bar, vertical)

  const others = [...group.children].filter(
    (child) =>
      !child.matches(LAID_OUT) && getComputedStyle(child).display !== "none"
  )
  const othersLength = others.reduce(
    (sum, child) => sum + along(child) + gap,
    0
  )
  const readouts = bar.querySelector<HTMLElement>(
    "[data-slot=toolbelt-readouts]"
  )
  const readoutsLength = readouts
    ? Math.min(
        Number(readouts.dataset.length) ||
          (vertical ? readouts.scrollHeight : readouts.scrollWidth),
        length * READOUTS_SHARE
      ) + barGap
    : 0
  const room = length - readoutsLength - othersLength

  const each = TOOL_LENGTH + gap
  if (tools.length * each <= room) return { overflow: [] }

  const fit = Math.max(0, Math.floor((room - MORE_LENGTH - gap) / each))
  return { overflow: tools.slice(fit).map((tool) => tool.id) }
}

const sameLayout = (a: ToolsLayout, b: ToolsLayout) =>
  a.overflow.join() === b.overflow.join()

const ToolsLayoutContext = React.createContext<
  (ToolsLayout & { moreButton: HTMLElement | null }) | null
>(null)

/**
 * The tool buttons and actions at the end of the bar. Tools come first, in
 * the settings' order; those that don't fit go in a More menu after them, so
 * the other controls, such as Settings, always stay in reach
 */
function ToolbeltTools({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  const { settings, tools, popupSide, isOpen, toggle } = useToolbelt()
  const vertical = isVertical(settings.position)
  const group = React.useRef<HTMLDivElement>(null)
  const [moreButton, setMoreButton] = React.useState<HTMLButtonElement | null>(
    null
  )
  const [menuOpen, setMenuOpen] = React.useState(false)
  const [layout, setLayout] = React.useState<ToolsLayout>({ overflow: [] })

  const shown = tools.filter((tool) => tool.shown)
  const latestShown = React.useRef(shown)
  React.useLayoutEffect(() => {
    latestShown.current = shown
  })
  const shownKey = shown.map((tool) => tool.id).join("|")

  React.useLayoutEffect(() => {
    const element = group.current
    const bar = element?.closest<HTMLElement>("[data-slot=toolbelt-bar]")
    if (!element || !bar) return
    const update = () => {
      const next = layoutTools(element, bar, latestShown.current, vertical)
      setLayout((previous) => (sameLayout(previous, next) ? previous : next))
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(bar)
    window.addEventListener("resize", update)
    return () => {
      observer.disconnect()
      window.removeEventListener("resize", update)
    }
  }, [vertical, shownKey])

  const overflowed = shown.filter((tool) => layout.overflow.includes(tool.id))

  return (
    <ToolsLayoutContext value={{ ...layout, moreButton }}>
      <div
        ref={group}
        data-slot="toolbelt-tools"
        className={cn(
          "flex shrink-0 items-center gap-(--toolbelt-gap)",
          vertical ? "mt-auto w-full flex-col" : "ml-auto h-full",
          className
        )}
        {...props}
      >
        {children}
        {overflowed.length > 0 && (
          <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
            <ToolbeltTip content="More tools">
              <DropdownMenuTrigger
                render={
                  <ToolbeltToolButton
                    ref={setMoreButton}
                    pressed={
                      menuOpen || overflowed.some((tool) => isOpen(tool.id))
                    }
                    aria-label="More tools"
                    data-slot="toolbelt-more"
                    style={{ order: -1 }}
                  />
                }
              >
                {vertical ? (
                  <IconPlaceholder
                    lucide="EllipsisVerticalIcon"
                    tabler="IconDotsVertical"
                    hugeicons="MoreVerticalIcon"
                    phosphor="DotsThreeVerticalIcon"
                    remixicon="RiMore2Line"
                  />
                ) : (
                  <IconPlaceholder
                    lucide="EllipsisIcon"
                    tabler="IconDots"
                    hugeicons="MoreHorizontalIcon"
                    phosphor="DotsThreeIcon"
                    remixicon="RiMoreLine"
                  />
                )}
                {overflowed.some((tool) => tool.active) && <ActiveDot />}
              </DropdownMenuTrigger>
            </ToolbeltTip>
            <DropdownMenuContent
              side={popupSide}
              align="end"
              sideOffset={8}
              {...ui}
              className="w-auto min-w-40"
            >
              <DropdownMenuGroup>
                {overflowed.map((tool) => (
                  <DropdownMenuItem
                    key={tool.id}
                    onClick={() => toggle(tool.id, moreButton)}
                    className={cn(
                      "text-xs [&_svg:not([class*='size-'])]:size-3.5",
                      isOpen(tool.id) && "font-medium"
                    )}
                  >
                    {tool.icon}
                    <span className="flex-1">{tool.label}</span>
                    {tool.active && (
                      <span className="size-1.5 rounded-full bg-primary" />
                    )}
                    {isOpen(tool.id) && (
                      <IconPlaceholder
                        lucide="CheckIcon"
                        tabler="IconCheck"
                        hugeicons="Tick02Icon"
                        phosphor="CheckIcon"
                        remixicon="RiCheckLine"
                      />
                    )}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </ToolsLayoutContext>
  )
}

/**
 * The button every tool has in the bar: an icon toggle, on a muted fill
 * while what it opens is open, as a design tool's toolbar shows the tool in
 * hand. Other
 * controls that open something, such as Settings, use it too, so the bar's
 * controls match
 */
function ToolbeltToolButton({
  className,
  ...props
}: React.ComponentProps<typeof Toggle>) {
  return (
    <Toggle
      className={cn(
        "relative size-(--toolbelt-tool) min-w-0 p-0 aria-pressed:bg-muted aria-pressed:text-foreground",
        TRIGGER_SHAPE,
        className
      )}
      {...props}
    />
  )
}

function ActiveDot() {
  return (
    <span
      data-slot="toolbelt-tool-active"
      className="absolute top-1 right-1 size-1.5 rounded-full bg-primary ring-2 ring-background group-aria-pressed/toggle:ring-muted"
    />
  )
}

/**
 * A tool: a button in the bar that opens its children in a draggable window,
 * or with `display="popover"` in a popover off the button. This is how every
 * tool is built, the built-in ones included.
 */
function ToolbeltTool({
  id,
  label,
  icon,
  display = "window",
  width = TOOL_SIZE[display].width,
  height = TOOL_SIZE[display].height,
  placement = "trigger",
  header = true,
  active = false,
  info,
  children,
}: {
  /** Stable id: remembers the window across reloads and lets readouts open it */
  id: string
  label: string
  icon: React.ReactNode
  /** A draggable window that stays open, or a popover that closes on a click away */
  display?: ToolDisplay
  /**
   * The size in px. A window opens at it and can be resized from its corner;
   * a popover is that wide and at most that tall
   */
  width?: number
  height?: number
  /** Where a window opens: beside its button, or at the top of the page */
  placement?: ToolPlacement
  /**
   * A popover's title row. Without it the content fills the popover, for
   * tools whose content says what they are; a window always has one, to drag
   */
  header?: boolean
  /** The tool is changing the page, which earns its button a dot */
  active?: boolean
  /** An explanation behind an info icon beside the tool's title */
  info?: React.ReactNode
  children: React.ReactNode
}) {
  const {
    settings,
    registerTool,
    updateTool,
    configureTool,
    isToolShown,
    isOpen,
    toggle,
    open,
    close,
    focus,
    openTools,
    openedAt,
    windowLayer,
  } = useToolbelt()
  const layout = React.useContext(ToolsLayoutContext)

  const latestInfo = React.useRef({ label, icon, active })
  React.useEffect(() => {
    latestInfo.current = { label, icon, active }
  })
  React.useEffect(
    () => registerTool(id, latestInfo.current),
    [registerTool, id]
  )
  React.useEffect(
    () => updateTool(id, { label, icon: latestInfo.current.icon, active }),
    [updateTool, id, label, active]
  )
  React.useEffect(
    () => configureTool(id, { display, width, height, placement }),
    [configureTool, id, display, width, height, placement]
  )

  if (!isToolShown(id)) return null

  const opened = isOpen(id)
  const overflowed = layout?.overflow.includes(id) ?? false
  const ordered = settings.toolOrder.indexOf(id)
  const order = ordered === -1 ? -2 : ordered - settings.toolOrder.length - 2

  const button = (
    <ToolbeltToolButton
      pressed={opened}
      onClick={
        display === "window" ? (e) => toggle(id, e.currentTarget) : undefined
      }
      aria-label={label}
      data-slot="toolbelt-tool"
      className={cn(overflowed && "hidden")}
      style={{ order }}
    >
      {icon}
      {active && <ActiveDot />}
    </ToolbeltToolButton>
  )

  if (display === "popover") {
    return (
      <Popover
        open={opened}
        onOpenChange={(next, { reason }) =>
          next ? open(id) : close(id, reason === "outside-press")
        }
      >
        <ToolbeltTip content={label}>
          <PopoverTrigger render={button} />
        </ToolbeltTip>
        <ToolbeltPopover
          title={label}
          icon={icon}
          width={width}
          height={height}
          header={header}
          info={info}
          anchor={overflowed ? layout?.moreButton : undefined}
        >
          {children}
        </ToolbeltPopover>
      </Popover>
    )
  }

  return (
    <>
      <ToolbeltTip content={label}>{button}</ToolbeltTip>
      {opened &&
        windowLayer &&
        createPortal(
          <ToolbeltWindow
            id={id}
            title={label}
            icon={icon}
            info={info}
            width={width}
            height={height}
            defaultPosition={openedAt[id] ?? { x: WINDOW_GAP, y: WINDOW_GAP }}
            zIndex={openTools.indexOf(id) + 1}
            onFocus={() => focus(id)}
            onClose={() => close(id)}
          >
            {children}
          </ToolbeltWindow>,
          windowLayer
        )}
    </>
  )
}

/**
 * The toolbelt's popover surface, off the bar and away from the page's edge,
 * for popover tools and the settings. It keeps that side even when there's
 * little room, getting shorter instead, so it never covers the bar; its
 * content scrolls. Built on Base UI rather than shadcn's PopoverContent for
 * that, and for `anchor`: a tool in the More menu opens off the More button,
 * its own being out of the bar
 */
function ToolbeltPopoverContent({
  anchor,
  align = "center",
  className,
  ...props
}: PopoverPrimitive.Popup.Props & {
  /** What it opens off, if not its trigger */
  anchor?: Element | null
  align?: "start" | "center" | "end"
}) {
  const { popupSide } = useToolbelt()
  const popup = React.useRef<HTMLDivElement>(null)
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Positioner
        side={popupSide}
        align={align}
        sideOffset={8}
        anchor={anchor ?? undefined}
        positionMethod="fixed"
        collisionAvoidance={{
          side: "none",
          align: "shift",
          fallbackAxisSide: "none",
        }}
        className="isolate z-50"
      >
        <PopoverPrimitive.Popup
          ref={popup}
          initialFocus={popup}
          {...ui}
          className={cn(
            "z-50 flex max-h-(--available-height) flex-col rounded-lg bg-popover text-xs text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-hidden",
            className
          )}
          {...props}
        />
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  )
}

/**
 * A popover tool's content: a title row over the content, which scrolls past
 * `height` or the room the popover has, whichever is less
 */
function ToolbeltPopover({
  title,
  icon,
  width,
  height,
  header = true,
  info,
  anchor,
  className,
  children,
}: {
  title: string
  icon?: React.ReactNode
  width: number
  height: number
  /** The title row; without it, the title only names the popover */
  header?: boolean
  /** An explanation behind an info icon beside the title */
  info?: React.ReactNode
  /** What it opens off, if not its trigger */
  anchor?: Element | null
  className?: string
  children: React.ReactNode
}) {
  return (
    <ToolbeltPopoverContent
      anchor={anchor}
      data-slot="toolbelt-popover"
      aria-label={header ? undefined : title}
      className={className}
      style={{
        width,
        maxHeight: `min(${height}px, var(--available-height))`,
      }}
    >
      {header && (
        <>
          <div className="flex shrink-0 items-center gap-1.5 px-3 py-2.5 text-muted-foreground [&_svg]:size-3.5 [&_svg]:shrink-0">
            {icon}
            <PopoverTitle className="truncate text-xs text-foreground">
              {title}
            </PopoverTitle>
            {info && <ToolbeltInfo>{info}</ToolbeltInfo>}
          </div>
          <Separator />
        </>
      )}
      <ScrollArea
        data-slot="toolbelt-popover-content"
        className="flex-1"
        viewportClassName="flex flex-col"
      >
        {children}
      </ScrollArea>
    </ToolbeltPopoverContent>
  )
}

/**
 * A floating window, dragged by its title bar within the page beside the bar
 * and resized from its bottom-right corner. Once dragged it keeps that
 * position, across reloads too; until then it opens at `defaultPosition`.
 */
function ToolbeltWindow({
  id,
  title,
  icon,
  info,
  width,
  height,
  defaultPosition,
  zIndex,
  onFocus,
  onClose,
  className,
  children,
}: {
  /** Stable id, also the key its dragged position is remembered under */
  id: string
  title: string
  icon?: React.ReactNode
  /** An explanation behind an info icon beside the title */
  info?: React.ReactNode
  width: number
  height: number
  defaultPosition: Position
  zIndex?: number
  onFocus?: () => void
  onClose: () => void
  className?: string
  children: React.ReactNode
}) {
  const { storageKey } = useToolbelt()
  const [saved, setSaved] = usePersistedState<Position | null>(
    `${storageKey}:window:${id}`,
    null
  )
  const [dragged, setDragged] = React.useState<Position | null>(null)
  const grab = React.useRef<Position | null>(null)
  const windowRef = React.useRef<HTMLDivElement>(null)
  const [size, setSize] = React.useState<Size>({ width, height })
  const [resizing, setResizing] = React.useState(false)
  React.useEffect(() => {
    if (!resizing) return
    const end = (e: PointerEvent) => {
      if (e.type === "pointermove" && e.buttons) return
      setResizing(false)
    }
    window.addEventListener("pointerup", end, true)
    window.addEventListener("pointercancel", end, true)
    window.addEventListener("pointermove", end, true)
    return () => {
      window.removeEventListener("pointerup", end, true)
      window.removeEventListener("pointercancel", end, true)
      window.removeEventListener("pointermove", end, true)
    }
  }, [resizing])
  React.useLayoutEffect(() => {
    const element = windowRef.current
    if (!element) return
    const observer = new ResizeObserver(() => {
      const next = { width: element.offsetWidth, height: element.offsetHeight }
      setSize((previous) =>
        previous.width === next.width && previous.height === next.height
          ? previous
          : next
      )
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  const space = useToolbeltSpace()
  const unclamped = dragged ?? saved ?? defaultPosition
  const position = space ? clamp(unclamped, size, space) : unclamped

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || (e.target as Element).closest("button")) return
    grab.current = { x: e.clientX - position.x, y: e.clientY - position.y }
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!grab.current || !space) return
    setDragged(
      clamp(
        { x: e.clientX - grab.current.x, y: e.clientY - grab.current.y },
        size,
        space
      )
    )
  }

  const onPointerUp = () => {
    if (!grab.current) return
    grab.current = null
    if (dragged) setSaved(dragged)
    setDragged(null)
  }

  return (
    <div
      ref={windowRef}
      role="dialog"
      aria-label={title}
      data-slot="toolbelt-window"
      className={cn(
        "pointer-events-auto absolute top-0 left-0 flex max-h-full max-w-full min-w-60 resize flex-col overflow-hidden rounded-lg border bg-background text-foreground shadow-xl",
        className
      )}
      style={{
        width,
        height,
        zIndex,
        transform: `translate(${position.x}px, ${position.y}px)`,
      }}
      onPointerDownCapture={(e) => {
        onFocus?.()
        const box = e.currentTarget.getBoundingClientRect()
        if (
          e.button === 0 &&
          e.clientX > box.right - RESIZE_HANDLE &&
          e.clientY > box.bottom - RESIZE_HANDLE
        )
          setResizing(true)
      }}
      onFocusCapture={onFocus}
    >
      <div
        data-slot="toolbelt-window-header"
        className="flex h-(--toolbelt-title) shrink-0 cursor-grab touch-none items-center justify-between gap-2 border-b bg-muted/50 pr-1 pl-2 select-none active:cursor-grabbing"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground [&_svg]:size-3.5 [&_svg]:shrink-0">
          <IconPlaceholder
            lucide="GripVerticalIcon"
            tabler="IconGripVertical"
            hugeicons="DragDropVerticalIcon"
            phosphor="DotsSixVerticalIcon"
            remixicon="RiDraggable"
          />
          {icon}
          <span className="truncate font-medium text-foreground">{title}</span>
          {info && <ToolbeltInfo>{info}</ToolbeltInfo>}
        </div>
        <Button
          variant="ghost"
          size="icon-xs"
          onClick={onClose}
          aria-label={`Close ${title}`}
        >
          <IconPlaceholder
            lucide="XIcon"
            tabler="IconX"
            hugeicons="Cancel01Icon"
            phosphor="XIcon"
            remixicon="RiCloseLine"
          />
        </Button>
      </div>
      <ScrollArea
        data-slot="toolbelt-window-content"
        className="flex-1"
        viewportClassName="flex flex-col"
      >
        {children}
      </ScrollArea>
      {resizing && (
        <span
          aria-hidden="true"
          data-slot="toolbelt-window-size"
          className="pointer-events-none absolute right-5 bottom-1 rounded-sm border bg-background/90 px-1 font-mono text-[0.625rem] text-muted-foreground tabular-nums shadow-sm"
        >
          {size.width} × {size.height}
        </span>
      )}
    </div>
  )
}

/** An icon button in the bar for a one-off action, such as a screenshot */
function ToolbeltAction({
  label,
  ...props
}: React.ComponentProps<typeof Button> & { label: React.ReactNode }) {
  return (
    <ToolbeltTip content={label}>
      <Button
        size="icon"
        variant="ghost"
        aria-label={typeof label === "string" ? label : undefined}
        data-slot="toolbelt-action"
        {...props}
        className={cn(TRIGGER_SHAPE, props.className)}
      />
    </ToolbeltTip>
  )
}

/** Hides the toolbelt until its shortcut is pressed again */
function ToolbeltHide(
  props: Omit<React.ComponentProps<typeof ToolbeltAction>, "label">
) {
  const { hide } = useToolbelt()
  const shortcutLabel = useToggleShortcutLabel()
  return (
    <ToolbeltAction
      label={
        <>
          Hide <Kbd>{shortcutLabel}</Kbd>
        </>
      }
      aria-label="Hide developer tools"
      onClick={hide}
      {...props}
    >
      <IconPlaceholder
        lucide="EyeOffIcon"
        tabler="IconEyeOff"
        hugeicons="ViewOffIcon"
        phosphor="EyeSlashIcon"
        remixicon="RiEyeOffLine"
      />
    </ToolbeltAction>
  )
}

export {
  BAR_SIZE as TOOLBELT_BAR_SIZE,
  RESERVED_SIZE as TOOLBELT_RESERVED_SIZE,
  GEOMETRY as TOOLBELT_GEOMETRY,
  FRAME_ATTRIBUTE as TOOLBELT_FRAME_ATTRIBUTE,
  UI_ATTRIBUTE as TOOLBELT_UI_ATTRIBUTE,
  BACKDROP_CLASS as TOOLBELT_BACKDROP_CLASS,
  BACKDROP_STYLE as TOOLBELT_BACKDROP_STYLE,
  TRIGGER_SHAPE as TOOLBELT_TRIGGER_SHAPE,
  isToolbeltUi,
  DEFAULT_SETTINGS as TOOLBELT_DEFAULT_SETTINGS,
  Toolbelt,
  ToolbeltBar,
  ToolbeltSeparator,
  ToolbeltReadouts,
  ToolbeltReadout,
  ToolbeltTools,
  ToolbeltTool,
  ToolbeltToolButton,
  ToolbeltWindow,
  ToolbeltPopover,
  ToolbeltPopoverContent,
  ToolbeltAction,
  ToolbeltHide,
  ToolbeltTip,
  ToolbeltInfo,
  useToolbelt,
  useToolbeltSpace,
  useToggleShortcutLabel,
  type ToolbeltPosition,
  type ToolbeltSettings,
  type ToolbeltToolInfo,
  type ToolbeltReadoutInfo,
  type ToolDisplay,
}
