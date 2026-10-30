"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { EyeOffIcon, GripVerticalIcon, InfoIcon, XIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card"
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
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
}

const DEFAULT_SETTINGS: ToolbeltSettings = {
  position: "bottom",
  reserveSpace: true,
  toolLabels: "auto",
  readouts: true,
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
  registerTool: (id: string, config: ToolConfig) => () => void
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

/** A short tooltip on a bar control, opening away from the page's edge */
function ToolbeltTip({
  content,
  children,
}: {
  content: React.ReactNode
  children: React.ReactElement
}) {
  const side = React.useContext(ToolbeltContext)?.popupSide
  return (
    <Tooltip>
      <TooltipTrigger render={children} />
      <TooltipContent side={side}>{content}</TooltipContent>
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
      <HoverCardContent className="flex w-60 flex-col gap-1.5 text-xs leading-relaxed">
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
  return inFrame ? <FrameShortcut /> : <ToolbeltRoot {...props} />
}

/**
 * Inside a toolbelt frame, hands the hide shortcut to the toolbelt around it,
 * which can't hear keys pressed while the frame has focus
 */
function FrameShortcut() {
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
  const tools = React.useRef(new Map<string, ToolConfig>())
  const shortcutLabel = useToggleShortcutLabel()

  const registerTool = React.useCallback((id: string, config: ToolConfig) => {
    tools.current.set(id, config)
    return () => {
      tools.current.delete(id)
    }
  }, [])

  const isPopover = (id: string) => tools.current.get(id)?.display === "popover"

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
    const config = tools.current.get(id)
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
    registerTool,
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
              className="fixed right-3 bottom-3 z-50 flex items-center gap-3 rounded-lg border bg-popover py-2 pr-2 pl-3 text-xs text-popover-foreground shadow-lg"
            >
              Developer tools hidden. Press <Kbd>{shortcutLabel}</Kbd> to show
              them again.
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

/**
 * The live readouts at the start of the bar. They give way first on a short
 * bar, so the tools stay reachable, and run down a bar along the side
 */
function ToolbeltReadouts({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const { settings } = useToolbelt()
  if (!settings.readouts) return null
  return (
    <div
      data-slot="toolbelt-readouts"
      className={cn(
        "flex items-center gap-2 overflow-hidden whitespace-nowrap",
        isVertical(settings.position)
          ? "min-h-0 w-full [writing-mode:vertical-rl]"
          : "h-full min-w-0",
        className
      )}
      {...props}
    />
  )
}

/** A live value in the bar. With `tool`, clicking it opens that tool */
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
  const { toggle, settings } = useToolbelt()
  const vertical = isVertical(settings.position)
  const content = tool ? (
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

/** The tool buttons and actions at the end of the bar */
function ToolbeltTools({ className, ...props }: React.ComponentProps<"div">) {
  const { settings } = useToolbelt()
  return (
    <div
      data-slot="toolbelt-tools"
      className={cn(
        "flex shrink-0 items-center gap-0.5",
        // Across the whole bar, so separators in it match those in the readouts
        isVertical(settings.position)
          ? "mt-auto w-full flex-col"
          : "ml-auto h-full",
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
  /** The tool is changing the page, which earns its button a dot */
  active?: boolean
  /** The tool's content */
  children: React.ReactNode
}) {
  const {
    settings,
    registerTool,
    isOpen,
    toggle,
    open,
    close,
    focus,
    openTools,
    openedAt,
    windowLayer,
  } = useToolbelt()

  React.useEffect(
    () => registerTool(id, { display, width, height, placement }),
    [registerTool, id, display, width, height, placement]
  )

  const opened = isOpen(id)
  const labels = isVertical(settings.position) ? "never" : settings.toolLabels

  const button = (
    <Toggle
      size="sm"
      pressed={opened}
      // A popover's trigger opens and closes it instead
      onClick={
        display === "window" ? (e) => toggle(id, e.currentTarget) : undefined
      }
      aria-label={label}
      data-slot="toolbelt-tool"
      className="relative h-6 px-1.5 text-xs aria-pressed:text-foreground"
    >
      {icon}
      <span
        className={cn(
          labels === "never" && "hidden",
          // Icons alone until the bar has room for every label
          labels === "auto" && "hidden @4xl/toolbelt:inline"
        )}
      >
        {label}
      </span>
      {active && (
        <span
          data-slot="toolbelt-tool-active"
          className="absolute top-0.5 right-0.5 size-1.5 rounded-full bg-primary"
        />
      )}
    </Toggle>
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
 * A popover tool's content, off its button and away from the page's edge:
 * a title row over the content, which scrolls past `height`
 */
function ToolbeltPopover({
  title,
  icon,
  width,
  height,
  className,
  children,
}: {
  title: string
  icon?: React.ReactNode
  width: number
  height: number
  className?: string
  children: React.ReactNode
}) {
  const { popupSide } = useToolbelt()
  const popup = React.useRef<HTMLDivElement>(null)
  return (
    <PopoverContent
      side={popupSide}
      sideOffset={8}
      // The popup itself rather than its first control, which may be an info
      // icon whose card would open along with the popover
      ref={popup}
      initialFocus={popup}
      data-slot="toolbelt-popover"
      className={cn("gap-0 p-0 text-xs", className)}
      style={{ width, maxHeight: height }}
    >
      <div className="flex shrink-0 items-center gap-1.5 px-3 py-2.5 text-muted-foreground [&_svg]:size-3.5 [&_svg]:shrink-0">
        {icon}
        <PopoverTitle className="truncate text-xs text-foreground">
          {title}
        </PopoverTitle>
      </div>
      <Separator />
      <div
        data-slot="toolbelt-popover-content"
        className="min-h-0 flex-1 overflow-auto"
      >
        {children}
      </div>
    </PopoverContent>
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
  DEFAULT_SETTINGS as TOOLBELT_DEFAULT_SETTINGS,
  Toolbelt,
  ToolbeltBar,
  ToolbeltSeparator,
  ToolbeltReadouts,
  ToolbeltReadout,
  ToolbeltTools,
  ToolbeltTool,
  ToolbeltWindow,
  ToolbeltPopover,
  ToolbeltAction,
  ToolbeltHide,
  ToolbeltTip,
  ToolbeltInfo,
  useToolbelt,
  useToolbeltSpace,
  useToggleShortcutLabel,
  type ToolbeltPosition,
  type ToolbeltSettings,
  type ToolDisplay,
}
