"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { EyeOffIcon, GripVerticalIcon, XIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { Separator } from "@/components/ui/separator"
import { Toggle } from "@/components/ui/toggle"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { usePersistedState } from "@/registry/toolbelt/hooks/use-persisted-state"
import { useWindowSize } from "@/registry/toolbelt/hooks/use-window-size"

/** The bar's height in px; `h-9` on the bar and `bottom-9` on the window layer */
const BAR_HEIGHT = 36

/**
 * Marks an iframe showing the app inside the toolbelt, such as the Viewport
 * tool's. The page in it renders no toolbelt of its own.
 */
const FRAME_ATTRIBUTE = "data-toolbelt-frame"

/** Space between a window and the bar or the page's edge */
const WINDOW_GAP = 8

/** How long the "hidden" notice stays up */
const HIDDEN_NOTICE_MS = 6000

type Position = { x: number; y: number }

type ToolPlacement = "trigger" | "top-center"

type ToolConfig = { width: number; height: number; placement: ToolPlacement }

type ToolbeltContextValue = {
  storageKey: string
  /** Open tools, least-recently-focused first: also their stacking order */
  openTools: string[]
  /** Where each tool's window opened, beside the control that opened it */
  openedAt: Partial<Record<string, Position>>
  windowLayer: HTMLDivElement | null
  registerTool: (id: string, config: ToolConfig) => () => void
  isOpen: (id: string) => boolean
  open: (id: string, trigger?: Element | null) => void
  close: (id: string) => void
  toggle: (id: string, trigger?: Element | null) => void
  focus: (id: string) => void
  hide: () => void
}

const ToolbeltContext = React.createContext<ToolbeltContextValue | null>(null)

/** The toolbelt's state, for custom parts and tools: open, close and focus tools by id */
function useToolbelt() {
  const context = React.useContext(ToolbeltContext)
  if (!context) throw new Error("useToolbelt must be used within <Toolbelt>")
  return context
}

// Mod+Shift+. shows and hides the toolbelt. Matched on the physical key,
// since Shift turns "." into ">" on many layouts
const isMacPlatform = () => /Mac|iPhone|iPad/.test(navigator.userAgent)
const isToggleShortcut = (e: KeyboardEvent) =>
  (isMacPlatform() ? e.metaKey : e.ctrlKey) && e.shiftKey && e.code === "Period"

const noSubscription = () => () => {}

function useToggleShortcutLabel() {
  const isMac = React.useSyncExternalStore(
    noSubscription,
    isMacPlatform,
    () => false
  )
  return isMac ? "⌘⇧." : "Ctrl+Shift+."
}

/**
 * Where a window opens: just above the bar, centred on the control that
 * opened it, and shifted along the bar where that would cross the edge
 */
const besideTrigger = (trigger: Element, { width, height }: ToolConfig) => {
  const rect = trigger.getBoundingClientRect()
  const x = rect.left + rect.width / 2 - width / 2
  return {
    x: Math.max(
      WINDOW_GAP,
      Math.min(x, window.innerWidth - width - WINDOW_GAP)
    ),
    y: Math.max(0, window.innerHeight - BAR_HEIGHT - height - WINDOW_GAP),
  }
}

/** Where a window opens at the top of the page, centred across it */
const topCenter = ({ width }: ToolConfig) => ({
  x: Math.max(WINDOW_GAP, (window.innerWidth - width) / 2),
  y: WINDOW_GAP,
})

/**
 * Keeps a window inside the page above the bar: a position saved on a larger
 * page, or a window opened before the page narrowed, would otherwise hang off
 * its edge. A window larger than the page keeps its top-left corner in view
 */
const clamp = ({ x, y }: Position, width: number, height: number) => ({
  x: Math.max(0, Math.min(x, window.innerWidth - width)),
  y: Math.max(0, Math.min(y, window.innerHeight - BAR_HEIGHT - height)),
})

/** A short tooltip on an existing element, which keeps its own behaviour */
function ToolbeltTip({
  content,
  children,
}: {
  content: React.ReactNode
  children: React.ReactElement
}) {
  return (
    <Tooltip>
      <TooltipTrigger render={children} />
      <TooltipContent>{content}</TooltipContent>
    </Tooltip>
  )
}

// Same-origin frames only: a cross-origin parent leaves frameElement null
const isInToolbeltFrame = () =>
  window.frameElement?.hasAttribute(FRAME_ATTRIBUTE) ?? false

type ToolbeltProps = {
  /** Prefix for everything the toolbelt keeps in localStorage */
  storageKey?: string
  /** Pad the page's body so the bar never covers the end of the page */
  reserveSpace?: boolean
  children: React.ReactNode
}

/**
 * The root: holds which tools are open, where their windows are and whether
 * the toolbelt is hidden, all remembered in localStorage under `storageKey`.
 * Compose the bar inside it.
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

function ToolbeltRoot({
  storageKey = "toolbelt",
  reserveSpace = true,
  children,
}: ToolbeltProps) {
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
  const tools = React.useRef(new Map<string, ToolConfig>())
  const shortcutLabel = useToggleShortcutLabel()

  const registerTool = React.useCallback((id: string, config: ToolConfig) => {
    tools.current.set(id, config)
    return () => {
      tools.current.delete(id)
    }
  }, [])

  const isOpen = (id: string) => openTools.includes(id)

  const focus = (id: string) => {
    // Already on top: skip the write, since every click inside a window focuses it
    if (openTools[openTools.length - 1] === id) return
    setOpenTools((previous) => [...previous.filter((t) => t !== id), id])
  }

  const close = (id: string) =>
    setOpenTools((previous) => previous.filter((t) => t !== id))

  const open = (id: string, trigger?: Element | null) => {
    const config = tools.current.get(id)
    if (config) {
      const at =
        config.placement === "top-center"
          ? topCenter(config)
          : trigger
            ? besideTrigger(trigger, config)
            : undefined
      if (at) setOpenedAt((previous) => ({ ...previous, [id]: at }))
    }
    focus(id)
  }

  const toggle = (id: string, trigger?: Element | null) =>
    isOpen(id) ? close(id) : open(id, trigger)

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
    if (hidden || !reserveSpace) return
    const previous = document.body.style.paddingBottom
    document.body.style.paddingBottom = `${BAR_HEIGHT}px`
    return () => {
      document.body.style.paddingBottom = previous
    }
  }, [hidden, reserveSpace])

  const context: ToolbeltContextValue = {
    storageKey,
    openTools,
    openedAt,
    windowLayer,
    registerTool,
    isOpen,
    open,
    close,
    toggle,
    focus,
    hide,
  }

  return (
    <ToolbeltContext value={context}>
      <TooltipProvider delay={300}>
        {hidden ? (
          hiddenNotice && (
            <div
              role="status"
              data-slot="toolbelt-hidden-notice"
              className="fixed right-3 bottom-3 z-50 flex items-center gap-3 rounded-lg border bg-popover py-2 pr-2 pl-3 text-xs text-popover-foreground shadow-lg"
            >
              Toolbelt hidden. Press <Kbd>{shortcutLabel}</Kbd> to show it
              again.
              <Button size="xs" variant="outline" onClick={show}>
                Undo
              </Button>
            </div>
          )
        ) : (
          <>
            {/* The page above the bar, which windows drag within */}
            <div
              ref={setWindowLayer}
              data-slot="toolbelt-window-layer"
              className="pointer-events-none fixed inset-x-0 top-0 bottom-9 z-50"
            />
            {children}
          </>
        )}
      </TooltipProvider>
    </ToolbeltContext>
  )
}

/** The bar along the bottom of the page. Put readouts and tools in it */
function ToolbeltBar({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      role="toolbar"
      aria-label="Developer tools"
      data-slot="toolbelt-bar"
      className={cn(
        "@container/toolbelt fixed inset-x-0 bottom-0 z-50 flex h-9 items-center gap-2 border-t bg-background px-3 text-xs text-muted-foreground select-none",
        className
      )}
      {...props}
    />
  )
}

/** The name at the start of the bar */
function ToolbeltLabel({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="toolbelt-label"
      className={cn("shrink-0 font-medium text-foreground", className)}
      {...props}
    />
  )
}

function ToolbeltSeparator({
  className,
  ...props
}: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      orientation="vertical"
      data-slot="toolbelt-separator"
      className={cn("my-2.5", className)}
      {...props}
    />
  )
}

/**
 * The live readouts at the start of the bar. They give way first on a
 * narrow bar, so the tools stay reachable
 */
function ToolbeltReadouts({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="toolbelt-readouts"
      className={cn(
        "flex h-full min-w-0 items-center gap-2 overflow-hidden whitespace-nowrap",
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
  const { toggle } = useToolbelt()
  const content = tool ? (
    <button
      type="button"
      data-slot="toolbelt-readout"
      aria-label={label}
      onClick={(e) => toggle(tool, e.currentTarget)}
      className={cn(
        "flex h-6 shrink-0 items-center gap-2 rounded px-1 font-mono tabular-nums outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50",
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
  return (
    <div
      data-slot="toolbelt-tools"
      className={cn("ml-auto flex shrink-0 items-center gap-0.5", className)}
      {...props}
    />
  )
}

/**
 * A tool: a button in the bar that opens its children in a draggable window.
 * This is how every tool is built, the built-in ones included.
 */
function ToolbeltTool({
  id,
  label,
  icon,
  width = 400,
  height = 480,
  placement = "trigger",
  active = false,
  children,
}: {
  /** Stable id: remembers the window across reloads and lets readouts open it */
  id: string
  label: string
  icon: React.ReactNode
  /** The window's initial size in px; it can be resized from its corner */
  width?: number
  height?: number
  /** Where the window opens: above its button, or at the top of the page */
  placement?: ToolPlacement
  /** The tool is changing the page, which earns its button a dot */
  active?: boolean
  /** The window's content */
  children: React.ReactNode
}) {
  const {
    registerTool,
    isOpen,
    toggle,
    close,
    focus,
    openTools,
    openedAt,
    windowLayer,
  } = useToolbelt()

  React.useEffect(
    () => registerTool(id, { width, height, placement }),
    [registerTool, id, width, height, placement]
  )

  const opened = isOpen(id)

  return (
    <>
      <ToolbeltTip content={label}>
        <Toggle
          size="sm"
          pressed={opened}
          onClick={(e) => toggle(id, e.currentTarget)}
          aria-label={label}
          data-slot="toolbelt-tool"
          className="h-6 text-xs"
        >
          {icon}
          {/* Icons alone until the bar has room for every label */}
          <span className="hidden @4xl/toolbelt:inline">{label}</span>
          {active && (
            <span
              data-slot="toolbelt-tool-active"
              className="size-1.5 rounded-full bg-primary"
            />
          )}
        </Toggle>
      </ToolbeltTip>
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
 * A floating window, dragged by its title bar within the page above the bar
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
  // Re-renders on resize, so the position is clamped to the new size
  useWindowSize()
  const position = clamp(dragged ?? saved ?? defaultPosition, width, height)

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || (e.target as Element).closest("button")) return
    grab.current = { x: e.clientX - position.x, y: e.clientY - position.y }
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!grab.current) return
    setDragged(
      clamp(
        { x: e.clientX - grab.current.x, y: e.clientY - grab.current.y },
        e.currentTarget.parentElement?.offsetWidth ?? width,
        e.currentTarget.parentElement?.offsetHeight ?? height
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
          Hide toolbelt <Kbd>{shortcutLabel}</Kbd>
        </>
      }
      aria-label="Hide toolbelt"
      onClick={hide}
      {...props}
    >
      <EyeOffIcon />
    </ToolbeltAction>
  )
}

export {
  BAR_HEIGHT as TOOLBELT_BAR_HEIGHT,
  FRAME_ATTRIBUTE as TOOLBELT_FRAME_ATTRIBUTE,
  Toolbelt,
  ToolbeltBar,
  ToolbeltLabel,
  ToolbeltSeparator,
  ToolbeltReadouts,
  ToolbeltReadout,
  ToolbeltTools,
  ToolbeltTool,
  ToolbeltWindow,
  ToolbeltAction,
  ToolbeltHide,
  useToolbelt,
}
