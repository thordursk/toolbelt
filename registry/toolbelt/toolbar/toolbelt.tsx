"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import {
  CheckIcon,
  EllipsisIcon,
  EllipsisVerticalIcon,
  EyeOffIcon,
  GripVerticalIcon,
  InfoIcon,
  XIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card"
import { Popover, PopoverTitle, PopoverTrigger } from "@/components/ui/popover"
import { Kbd } from "@/components/ui/kbd"
import { Separator } from "@/components/ui/separator"
import { Toggle } from "@/components/ui/toggle"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  clearPersistedState,
  usePersistedState,
} from "@/registry/toolbelt/hooks/use-persisted-state"
import { useWindowSize } from "@/registry/toolbelt/hooks/use-window-size"

/** The bar's thickness in px: `h-9` or `w-9` on the bar, matched by the window layer's inset */
const BAR_SIZE = 36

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

/** True for a node that's part of the toolbelt's own UI, or inside it */
const isToolbeltUi = (node: Node) =>
  node instanceof Element && node.closest(`[${UI_ATTRIBUTE}]`) !== null

/** Space between a window and the bar or the page's edge */
const WINDOW_GAP = 8

/** How long a control is hovered before the first tooltip shows */
const TOOLTIP_DELAY_MS = 400

/** How long the "hidden" notice stays up */
const HIDDEN_NOTICE_MS = 6000

/** The edge of the page the bar runs along */
type ToolbeltPosition = "bottom" | "top" | "left" | "right"

type ToolbeltSettings = {
  position: ToolbeltPosition
  /** Pad the page so the bar never covers it, rather than lying over it */
  reserveSpace: boolean
  /**
   * Labels beside the tools' icons: once the bar has room for them all, always,
   * or never. A bar along the left or right shows icons only
   */
  toolLabels: "auto" | "always" | "never"
  /** Show the readouts at the start of the bar */
  readouts: boolean
  /** Ids of the tools left out of the bar */
  hiddenTools: string[]
  /**
   * Ids of the tools in the order the bar shows them. Tools not in it follow,
   * in the order they're rendered
   */
  toolOrder: string[]
}

const DEFAULT_SETTINGS: ToolbeltSettings = {
  position: "bottom",
  reserveSpace: true,
  toolLabels: "auto",
  readouts: true,
  hiddenTools: [],
  toolOrder: [],
}

type Side = "top" | "bottom" | "left" | "right"

/** The side popups open on from the bar: away from the page's edge */
const POPUP_SIDE: Record<ToolbeltPosition, Side> = {
  bottom: "top",
  top: "bottom",
  left: "right",
  right: "left",
}

const isVertical = (position: ToolbeltPosition) =>
  position === "left" || position === "right"

type Size = { width: number; height: number }

/** The page beside the bar, which windows drag within */
const spaceBeside = (position: ToolbeltPosition, page: Size): Size =>
  isVertical(position)
    ? { width: page.width - BAR_SIZE, height: page.height }
    : { width: page.width, height: page.height - BAR_SIZE }

/** Where that space starts on the page */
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

/** A tool's size when it doesn't give one; a popover's height is its most */
const TOOL_SIZE: Record<ToolDisplay, { width: number; height: number }> = {
  window: { width: 400, height: 480 },
  popover: { width: 320, height: 480 },
}

/**
 * How long after a popover closes from a press outside it a toggle for it is
 * ignored: pressing a readout for an open popover closes it on pointerdown,
 * and the click that follows mustn't open it again
 */
const POPOVER_REOPEN_MS = 300

/** A tool as the settings list it */
type ToolbeltToolInfo = {
  id: string
  label: string
  icon: React.ReactNode
  /** Changing the page, which earns it a dot */
  active: boolean
  /** Shown in the bar, rather than hidden in the settings */
  shown: boolean
}

type ToolbeltContextValue = {
  storageKey: string
  settings: ToolbeltSettings
  updateSettings: (changes: Partial<ToolbeltSettings>) => void
  /** Back to the defaults, those given to Toolbelt included */
  resetSettings: () => void
  /** The side popups open on from the bar */
  popupSide: Side
  /** Open windows, least-recently-focused first: also their stacking order */
  openTools: string[]
  /** The tool whose popover is open; only one is at a time */
  openPopover: string | null
  /** Where each tool's window opened, beside the control that opened it */
  openedAt: Partial<Record<string, Position>>
  windowLayer: HTMLDivElement | null
  /** Every tool rendered in the bar, shown or hidden, in the bar's order */
  tools: ToolbeltToolInfo[]
  /** Lists a tool in the settings; returns its removal */
  registerTool: (
    id: string,
    info: Omit<ToolbeltToolInfo, "id" | "shown">
  ) => () => void
  /** How a tool's window or popover opens, read when it's opened */
  configureTool: (id: string, config: ToolConfig) => void
  /** Whether a tool is shown in the bar, rather than hidden in the settings */
  isToolShown: (id: string) => boolean
  /** Whether a tool's window or popover is open */
  isOpen: (id: string) => boolean
  open: (id: string, trigger?: Element | null) => void
  close: (id: string) => void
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

// Mod+. shows and hides the toolbelt. Matched on the physical key, since
// "." moves on some layouts, and only without other modifiers, so it leaves
// shortcuts such as Mod+Shift+. to the page
const isMacPlatform = () => /Mac|iPhone|iPad/.test(navigator.userAgent)
const isToggleShortcut = (e: KeyboardEvent) =>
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

/** A window's start along the bar: centred on its trigger, kept off the ends */
const along = (start: number, size: number, length: number, room: number) =>
  Math.max(
    WINDOW_GAP,
    Math.min(start + size / 2 - length / 2, room - length - WINDOW_GAP)
  )

/**
 * Where a window opens: just off the bar, centred on the control that opened
 * it, and shifted along the bar where that would cross the page's edge
 */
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

/** Where a window opens at the top of the page, centred across it */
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

/**
 * Keeps a window inside the page beside the bar: a position saved on a larger
 * page, or a window opened before the page narrowed, would otherwise hang off
 * its edge. A window larger than the page keeps its top-left corner in view
 */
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
    // Scrolling slides controls under a still pointer, which would open their
    // tooltips one after another, and moves an open one off its control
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
    // Timed here rather than by Base UI, whose group opens a tooltip at once
    // while a neighbour's is open
    <Tooltip
      open={open}
      onOpenChange={(next, { reason }) => {
        cancel()
        // Hovering waits; focusing, from the keyboard, doesn't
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
        <InfoIcon className="size-3" />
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

// Same-origin frames only: a cross-origin parent leaves frameElement null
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

/**
 * Framework dev indicators a page in a toolbelt frame hides, since the page
 * around the frame shows its own: each by its host element and the CSS for
 * its shadow root. Best effort, as these are the frameworks' internals; one
 * that changes just shows up in the frame again. Error overlays stay
 */
const FRAME_HIDDEN_INDICATORS = [
  // Next.js's dev tools button, beside its error overlay
  {
    host: "nextjs-portal",
    css: "#devtools-indicator { display: none !important; }",
  },
]

/**
 * The page in a toolbelt frame: no toolbelt of its own, no second framework
 * dev indicator, and the hide shortcut handed to the toolbelt around it,
 * which can't hear keys pressed while the frame has focus
 */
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
    const hide = () => {
      for (const { host, css } of FRAME_HIDDEN_INDICATORS) {
        for (const element of document.querySelectorAll(host)) {
          const root = element.shadowRoot
          if (!root || styled.has(root)) continue
          // Adopted rather than a <style> in the root, which the framework
          // re-rendering its overlay could remove
          const sheet = new CSSStyleSheet()
          sheet.replaceSync(css)
          root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet]
          styled.add(root)
        }
      }
    }
    hide()
    // Overlays mount after the page, on <body>
    const observer = new MutationObserver(hide)
    observer.observe(document.body, { childList: true })
    return () => observer.disconnect()
  }, [])

  return null
}

const LAYER_INSET: Record<ToolbeltPosition, string> = {
  bottom: "inset-x-0 top-0 bottom-9",
  top: "inset-x-0 top-9 bottom-0",
  left: "inset-y-0 right-0 left-9",
  right: "inset-y-0 right-9 left-0",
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
  // Popovers are passing, so unlike windows they aren't kept across reloads
  const [openPopover, setOpenPopover] = React.useState<string | null>(null)
  const popoverClosed = React.useRef({ id: "", at: 0 })
  // Tools in the order they register, which is the order they render in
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

  const configureTool = React.useCallback((id: string, config: ToolConfig) => {
    toolConfigs.current.set(id, config)
  }, [])

  const isToolShown = (id: string) => !settings.hiddenTools.includes(id)

  // The saved order first, then tools it doesn't know yet as they render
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

  const isPopover = (id: string) =>
    toolConfigs.current.get(id)?.display === "popover"

  const isOpen = (id: string) => openTools.includes(id) || openPopover === id

  const focus = (id: string) => {
    // Already on top: skip the write, since every click inside a window focuses it
    if (openTools[openTools.length - 1] === id) return
    setOpenTools((previous) => [...previous.filter((t) => t !== id), id])
  }

  const close = (id: string) => {
    if (openPopover === id) {
      popoverClosed.current = { id, at: performance.now() }
      setOpenPopover(null)
    }
    setOpenTools((previous) => previous.filter((t) => t !== id))
  }

  const open = (id: string, trigger?: Element | null) => {
    if (isPopover(id)) {
      const closed = popoverClosed.current
      if (closed.id === id && performance.now() - closed.at < POPOVER_REOPEN_MS)
        return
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
      if (at) setOpenedAt((previous) => ({ ...previous, [id]: at }))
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

  // Before paint, so the page never lays out under the bar first
  React.useLayoutEffect(() => {
    if (hidden || !settings.reserveSpace) return
    const side = BODY_PADDING[settings.position]
    const previous = document.body.style[side]
    document.body.style[side] = `${BAR_SIZE}px`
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
    configureTool,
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
      {/* One tooltip group for every control in the toolbelt: the first
          tooltip waits, then neighbours' open at once while one is showing */}
      <TooltipProvider delay={TOOLTIP_DELAY_MS}>
        {hidden ? (
          hiddenNotice && (
            <div
              role="status"
              data-slot="toolbelt-hidden-notice"
              {...ui}
              className="fixed right-3 bottom-3 z-50 flex items-center gap-2 rounded-lg border bg-popover py-1.5 pr-1.5 pl-3 text-xs text-popover-foreground shadow-lg"
            >
              Dev tools hidden
              {/* The shortcut that brings them back */}
              <Kbd>{shortcutLabel}</Kbd>
              <Button size="xs" variant="outline" onClick={show}>
                Undo
              </Button>
            </div>
          )
        ) : (
          <>
            {/* The page beside the bar, which windows drag within */}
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
  bottom: "inset-x-0 bottom-0 h-9 border-t px-3",
  top: "inset-x-0 top-0 h-9 border-b px-3",
  left: "inset-y-0 left-0 w-9 flex-col border-r py-3",
  right: "inset-y-0 right-0 w-9 flex-col border-l py-3",
}

/**
 * The bar along the edge of the page that the settings put it at. Put
 * readouts and tools in it
 */
function ToolbeltBar({ className, ...props }: React.ComponentProps<"div">) {
  const { settings } = useToolbelt()
  return (
    <div
      role="toolbar"
      aria-label="Developer tools"
      aria-orientation={
        isVertical(settings.position) ? "vertical" : "horizontal"
      }
      data-slot="toolbelt-bar"
      {...ui}
      data-position={settings.position}
      className={cn(
        "@container/toolbelt fixed z-50 flex items-center gap-2 bg-background text-xs text-muted-foreground select-none",
        BAR_POSITION[settings.position],
        className
      )}
      {...props}
    />
  )
}

/** A divider across the bar */
function ToolbeltSeparator({
  className,
  ...props
}: React.ComponentProps<typeof Separator>) {
  const { settings } = useToolbelt()
  const vertical = isVertical(settings.position)
  return (
    <Separator
      // Across the bar, so along a side bar it lies flat
      orientation={vertical ? "horizontal" : "vertical"}
      data-slot="toolbelt-separator"
      className={cn(vertical ? "data-horizontal:w-4" : "my-2.5", className)}
      {...props}
    />
  )
}

/** An element's length along the bar, with its margins */
function alongBar(element: Element, vertical: boolean) {
  const rect = element.getBoundingClientRect()
  const style = getComputedStyle(element)
  return vertical
    ? rect.height + parseFloat(style.marginTop) + parseFloat(style.marginBottom)
    : rect.width + parseFloat(style.marginLeft) + parseFloat(style.marginRight)
}

/** The bar's length inside its padding */
function barLength(bar: HTMLElement, vertical: boolean) {
  const style = getComputedStyle(bar)
  return vertical
    ? bar.clientHeight -
        parseFloat(style.paddingTop) -
        parseFloat(style.paddingBottom)
    : bar.clientWidth -
        parseFloat(style.paddingLeft) -
        parseFloat(style.paddingRight)
}

/** The +N button's length along the bar, and the separator's before it */
const MORE_READOUTS_LENGTH = 28 + 1

/** A readout in the hover card rather than the bar: it closes the card, and anchors popovers to its trigger */
const ReadoutsCardContext = React.createContext<{
  anchor: React.RefObject<HTMLElement | null>
  close: () => void
} | null>(null)

const isSeparator = (child: React.ReactNode) =>
  React.isValidElement(child) && child.type === ToolbeltSeparator

/** The readouts left once those of hidden tools go, without separators at either end or side by side */
function shownReadouts(
  children: React.ReactNode,
  isToolShown: (id: string) => boolean
) {
  const shown = React.Children.toArray(children).filter((child) => {
    if (!React.isValidElement<{ tool?: unknown }>(child)) return true
    const { tool } = child.props
    return typeof tool !== "string" || isToolShown(tool)
  })
  return shown.filter(
    (child, index) =>
      !isSeparator(child) ||
      (index > 0 &&
        index < shown.length - 1 &&
        !isSeparator(shown[index - 1]) &&
        // A run of separators keeps its first, if a readout follows the run
        shown.slice(index + 1).some((next) => !isSeparator(next)))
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
  const { settings, popupSide, isToolShown } = useToolbelt()
  const vertical = isVertical(settings.position)
  // A hidden tool's readout goes with it
  const items = shownReadouts(children, isToolShown)
  const list = React.useRef<HTMLDivElement>(null)
  const trigger = React.useRef<HTMLButtonElement>(null)
  const [cardOpen, setCardOpen] = React.useState(false)
  // Each item's length, kept while it's hidden so it can come back
  const lengths = React.useRef<number[]>([])
  // How many items fit, for the items it was measured with; all until then
  const [fitting, setFitting] = React.useState({ count: -1, fit: Infinity })
  const fit = fitting.count === items.length ? fitting.fit : items.length
  const enabled = settings.readouts

  React.useLayoutEffect(() => {
    const element = list.current
    const bar = element?.closest<HTMLElement>("[data-slot=toolbelt-bar]")
    if (!enabled || !element || !bar) return
    const count = items.length

    const measure = () => {
      const wrappers = [...element.children].filter((child) =>
        child.matches("[data-slot=toolbelt-readouts-item]")
      )
      wrappers.forEach((wrapper, index) => {
        // A hidden item keeps the length it had when last shown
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
      // The tools make room for all of them, up to their share of the bar
      element.dataset.length = String(total(count))

      const barStyle = getComputedStyle(bar)
      const barGap =
        parseFloat(vertical ? barStyle.rowGap : barStyle.columnGap) || 0
      const others = [...bar.children].filter(
        (child) =>
          child !== element && getComputedStyle(child).display !== "none"
      )
      // Their boxes only: the tools' auto margin is the space left over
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
        // Not ending on a separator: the +N button brings its own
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
    // Readouts whose values change length
    for (const child of element.querySelectorAll(
      ":scope > [data-slot=toolbelt-readouts-item] > *"
    ))
      observer.observe(child)
    return () => observer.disconnect()
    // items is new each render; its length and the fit change what's observed
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, vertical, items.length, fit])

  if (!enabled) return null
  const hidden = items.slice(fit).filter((item) => !isSeparator(item))

  return (
    <div
      ref={list}
      data-slot="toolbelt-readouts"
      className={cn(
        "flex items-center gap-2 overflow-hidden whitespace-nowrap",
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
                    "flex shrink-0 items-center rounded font-mono tabular-nums outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 data-popup-open:text-foreground",
                    vertical ? "w-6 py-1" : "h-6 px-1"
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
    </div>
  )
}

/**
 * A live value in the bar. With `tool`, clicking it opens that tool. In the
 * readouts' hover card it's a row, with its label beside it
 */
function ToolbeltReadout({
  tool,
  label,
  className,
  children,
}: {
  /** Id of the tool to open, as given to its ToolbeltTool */
  tool?: string
  /** Tooltip, and the accessible name when it opens a tool */
  label?: string
  className?: string
  children: React.ReactNode
}) {
  const { toggle, settings, isToolShown } = useToolbelt()
  const card = React.useContext(ReadoutsCardContext)
  const vertical = isVertical(settings.position)
  // A hidden tool can't open, so its readout is a plain value
  const opens = tool && isToolShown(tool)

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
      type="button"
      data-slot="toolbelt-readout"
      aria-label={label}
      onClick={(e) => toggle(tool, e.currentTarget)}
      className={cn(
        "flex shrink-0 items-center gap-2 rounded font-mono tabular-nums outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50",
        // Sized across the bar, whichever way its text runs
        vertical ? "w-6 py-1" : "h-6 px-1",
        className
      )}
    >
      {children}
    </button>
  ) : (
    <span
      data-slot="toolbelt-readout"
      className={cn(
        "flex shrink-0 items-center gap-2 font-mono tabular-nums",
        className
      )}
    >
      {children}
    </span>
  )
  return label ? <ToolbeltTip content={label}>{content}</ToolbeltTip> : content
}

/** A tool button's length along the bar with its icon alone: `min-w-7` across a horizontal bar, `h-6` down a vertical one */
const TOOL_ICON_LENGTH = { horizontal: 28, vertical: 24 }

/** A labelled tool button's width less its label: `px-1.5` either side of a 14px icon, and `gap-1` before the label */
const TOOL_LABEL_EXTRA = 12 + 14 + 4

/** The More button's length along the bar: a tool button's, `min-w-7` */
const MORE_LENGTH = 28

/** The most of the bar the readouts keep when the tools need room */
const READOUTS_SHARE = 0.4

/** Children of the tools group the layout places, rather than measures */
const LAID_OUT = "[data-slot=toolbelt-tool], [data-slot=toolbelt-more]"

let textCanvas: CanvasRenderingContext2D | null = null

/** A label's width, measured off screen so it counts even while overflowed */
function textWidth(text: string, font: string) {
  textCanvas ??= document.createElement("canvas").getContext("2d")
  if (!textCanvas) return text.length * 7
  textCanvas.font = font
  return textCanvas.measureText(text).width
}

type ToolsLayout = {
  /** Labels beside the tools' icons */
  labels: boolean
  /** Ids of the tools in the More menu rather than the bar, in the bar's order */
  overflow: string[]
}

/**
 * Which tools fit in the bar, and whether with labels. The readouts keep
 * their length up to a share of the bar, the other controls in the group keep
 * theirs, and the tools share what's left, in the bar's order; those that
 * don't fit go in the More menu. Auto labels show only if every tool fits
 * with its label.
 */
function layoutTools(
  group: HTMLElement,
  bar: HTMLElement,
  tools: Pick<ToolbeltToolInfo, "id" | "label">[],
  vertical: boolean,
  labelSetting: ToolbeltSettings["toolLabels"]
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
        // All of them, though some may be in the readouts' hover card
        Number(readouts.dataset.length) ||
          (vertical ? readouts.scrollHeight : readouts.scrollWidth),
        length * READOUTS_SHARE
      ) + barGap
    : 0
  const room = length - readoutsLength - othersLength

  const font = `500 ${groupStyle.fontSize} ${groupStyle.fontFamily}`
  const iconOnly = vertical
    ? TOOL_ICON_LENGTH.vertical
    : TOOL_ICON_LENGTH.horizontal
  const lengths = (labels: boolean) =>
    tools.map(
      (tool) =>
        (labels
          ? Math.ceil(TOOL_LABEL_EXTRA + textWidth(tool.label, font))
          : iconOnly) + gap
    )
  const sum = (values: number[]) => values.reduce((a, b) => a + b, 0)

  const labels =
    !vertical &&
    (labelSetting === "always" ||
      (labelSetting === "auto" && sum(lengths(true)) <= room))
  const each = lengths(labels)
  if (sum(each) <= room) return { labels, overflow: [] }

  let left = room - MORE_LENGTH - gap
  let fit = 0
  for (const toolLength of each) {
    if (toolLength > left) break
    left -= toolLength
    fit++
  }
  return { labels, overflow: tools.slice(fit).map((tool) => tool.id) }
}

const sameLayout = (a: ToolsLayout, b: ToolsLayout) =>
  a.labels === b.labels && a.overflow.join() === b.overflow.join()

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
  const [layout, setLayout] = React.useState<ToolsLayout>({
    labels: false,
    overflow: [],
  })

  const shown = tools.filter((tool) => tool.shown)
  // Read by the layout without re-running it for every new icon element
  const latestShown = React.useRef(shown)
  React.useLayoutEffect(() => {
    latestShown.current = shown
  })
  const shownKey = shown.map((tool) => `${tool.id}:${tool.label}`).join("|")

  React.useLayoutEffect(() => {
    const element = group.current
    const bar = element?.closest<HTMLElement>("[data-slot=toolbelt-bar]")
    if (!element || !bar) return
    const update = () => {
      const next = layoutTools(
        element,
        bar,
        latestShown.current,
        vertical,
        settings.toolLabels
      )
      setLayout((previous) => (sameLayout(previous, next) ? previous : next))
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(bar)
    return () => observer.disconnect()
  }, [vertical, settings.toolLabels, shownKey])

  const overflowed = shown.filter((tool) => layout.overflow.includes(tool.id))

  return (
    <ToolsLayoutContext value={{ ...layout, moreButton }}>
      <div
        ref={group}
        data-slot="toolbelt-tools"
        className={cn(
          "flex shrink-0 items-center gap-0.5",
          // Across the whole bar, so separators in it match those in the readouts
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
                    // Pressed while its menu, or a tool from it, is open
                    pressed={
                      menuOpen || overflowed.some((tool) => isOpen(tool.id))
                    }
                    aria-label="More tools"
                    data-slot="toolbelt-more"
                    // After the tools, before the other controls
                    style={{ order: -1 }}
                  />
                }
              >
                {vertical ? <EllipsisVerticalIcon /> : <EllipsisIcon />}
                {overflowed.some((tool) => tool.active) && (
                  <span className="absolute top-0.5 right-0.5 size-1.5 rounded-full bg-primary" />
                )}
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
                    {isOpen(tool.id) && <CheckIcon />}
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
 * The button every tool has in the bar: a small toggle, pressed while what it
 * opens is open. Other controls that open something, such as Settings, use it
 * too, so the bar's controls match
 */
function ToolbeltToolButton({
  className,
  ...props
}: React.ComponentProps<typeof Toggle>) {
  return (
    <Toggle
      size="sm"
      className={cn(
        "relative h-6 px-1.5 text-xs aria-pressed:text-foreground",
        className
      )}
      {...props}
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
  /** The tool's content */
  children: React.ReactNode
}) {
  const {
    settings,
    registerTool,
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

  // The latest icon, without re-registering for every new icon element
  const latestIcon = React.useRef(icon)
  React.useEffect(() => {
    latestIcon.current = icon
  })
  React.useEffect(
    () => registerTool(id, { label, icon: latestIcon.current, active }),
    [registerTool, id, label, active]
  )
  React.useEffect(
    () => configureTool(id, { display, width, height, placement }),
    [configureTool, id, display, width, height, placement]
  )

  // Still registered while hidden, so the settings can show it again
  if (!isToolShown(id)) return null

  const opened = isOpen(id)
  // In the More menu: the button leaves the bar, and the tool opens off the
  // More button instead
  const overflowed = layout?.overflow.includes(id) ?? false
  // Outside a ToolbeltTools nothing measures the bar, so only "always" labels
  const labelled = layout
    ? layout.labels
    : !isVertical(settings.position) && settings.toolLabels === "always"
  // Tools come first in the tools group: those the settings order, in that
  // order, then any it doesn't know yet, as rendered; then the More button,
  // then other controls. From the settings alone, so the bar never shifts as
  // tools register
  const ordered = settings.toolOrder.indexOf(id)
  const order = ordered === -1 ? -2 : ordered - settings.toolOrder.length - 2

  const button = (
    <ToolbeltToolButton
      pressed={opened}
      // A popover's trigger opens and closes it instead
      onClick={
        display === "window" ? (e) => toggle(id, e.currentTarget) : undefined
      }
      aria-label={label}
      data-slot="toolbelt-tool"
      className={cn(overflowed && "hidden")}
      style={{ order }}
    >
      {icon}
      <span className={cn(!labelled && "hidden")}>{label}</span>
      {active && (
        <span
          data-slot="toolbelt-tool-active"
          className="absolute top-0.5 right-0.5 size-1.5 rounded-full bg-primary"
        />
      )}
    </ToolbeltToolButton>
  )

  if (display === "popover") {
    return (
      <Popover
        open={opened}
        onOpenChange={(next) => (next ? open(id) : close(id))}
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
        // Fixed, like the bar: placed absolutely, it scrolls away with the
        // page and is put back a frame later, so it bounces
        positionMethod="fixed"
        collisionAvoidance={{
          side: "none",
          align: "shift",
          fallbackAxisSide: "none",
        }}
        className="isolate z-50"
      >
        <PopoverPrimitive.Popup
          // The popup itself rather than its first control, which may be an
          // info icon whose card would open along with the popover
          ref={popup}
          initialFocus={popup}
          {...ui}
          // shadcn's PopoverContent, without its padding and gap, and no
          // taller than the room it has
          className={cn(
            "z-50 flex max-h-(--available-height) origin-(--transform-origin) flex-col rounded-lg bg-popover text-xs text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-hidden duration-100 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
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
          </div>
          <Separator />
        </>
      )}
      <div
        data-slot="toolbelt-popover-content"
        className="min-h-0 flex-1 overflow-auto"
      >
        {children}
      </div>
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
  // While dragging, the live position; saved once the drag ends
  const [dragged, setDragged] = React.useState<Position | null>(null)
  const grab = React.useRef<Position | null>(null)
  // Also re-renders on resize, so the position is clamped to the new size
  const space = useToolbeltSpace()
  const unclamped = dragged ?? saved ?? defaultPosition
  const position = space
    ? clamp(unclamped, { width, height }, space)
    : unclamped

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || (e.target as Element).closest("button")) return
    grab.current = { x: e.clientX - position.x, y: e.clientY - position.y }
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!grab.current || !space) return
    const windowElement = e.currentTarget.parentElement
    setDragged(
      clamp(
        { x: e.clientX - grab.current.x, y: e.clientY - grab.current.y },
        // The window as resized from its corner, not as it opened
        {
          width: windowElement?.offsetWidth ?? width,
          height: windowElement?.offsetHeight ?? height,
        },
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
      // Capture, so a click anywhere inside raises the window even when the
      // content it landed on stops the event from bubbling
      onPointerDownCapture={onFocus}
      onFocusCapture={onFocus}
    >
      <div
        data-slot="toolbelt-window-header"
        className="flex h-8 shrink-0 cursor-grab touch-none items-center justify-between gap-2 border-b bg-muted/50 pr-1 pl-2 select-none active:cursor-grabbing"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground [&_svg]:size-3.5 [&_svg]:shrink-0">
          <GripVerticalIcon />
          {icon}
          <span className="truncate font-medium text-foreground">{title}</span>
        </div>
        <Button
          variant="ghost"
          size="icon-xs"
          onClick={onClose}
          aria-label={`Close ${title}`}
        >
          <XIcon />
        </Button>
      </div>
      <div
        data-slot="toolbelt-window-content"
        className="min-h-0 flex-1 overflow-auto"
      >
        {children}
      </div>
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
        size="icon-xs"
        variant="ghost"
        aria-label={typeof label === "string" ? label : undefined}
        data-slot="toolbelt-action"
        {...props}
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
      <EyeOffIcon />
    </ToolbeltAction>
  )
}

export {
  BAR_SIZE as TOOLBELT_BAR_SIZE,
  FRAME_ATTRIBUTE as TOOLBELT_FRAME_ATTRIBUTE,
  UI_ATTRIBUTE as TOOLBELT_UI_ATTRIBUTE,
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
  type ToolDisplay,
}
