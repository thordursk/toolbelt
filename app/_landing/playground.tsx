"use client"

import * as React from "react"
import Link from "next/link"
import {
  ActivityIcon,
  ArrowRightIcon,
  CameraIcon,
  FlagIcon,
  GripVerticalIcon,
  MonitorSmartphoneIcon,
  EllipsisVerticalIcon,
  SwatchBookIcon,
  XIcon,
} from "lucide-react"
import { useTheme } from "next-themes"

import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"
import { FrameRateChart } from "@/registry/toolbelt/tools/performance"

/**
 * A toolbelt in close-up, in two cards: one on the readouts at the start of
 * the bar, one on the tools at its end. They share one state, so they're one
 * bar: a readout switched off in the settings on the right goes from the
 * left. Drawn with the toolbar's look, a little larger, rather than run, so
 * it stays inside its cards; the real one is on /demo
 */

type ToolId = "viewport" | "screenshot" | "tokens" | "flags" | "settings"

// Performance first, as its readout leads the bar; Viewport last, beside
// the settings, where the tools card opens it
const TOOLS = [
  { id: "performance", label: "Performance", icon: <ActivityIcon /> },
  { id: "screenshot", label: "Screenshot", icon: <CameraIcon /> },
  { id: "tokens", label: "Tokens", icon: <SwatchBookIcon /> },
  { id: "flags", label: "Flags", icon: <FlagIcon /> },
  { id: "viewport", label: "Viewport", icon: <MonitorSmartphoneIcon /> },
] as const

const SETTINGS = { label: "Settings", icon: <EllipsisVerticalIcon /> }

const DEVICES = [
  { id: "full", label: "Full window", width: 1440, height: 900 },
  { id: "laptop", label: "Laptop", width: 1280, height: 800 },
  { id: "ipad", label: "iPad Air", width: 820, height: 1180 },
  { id: "iphone", label: "iPhone 16", width: 393, height: 852 },
] as const

type DeviceId = (typeof DEVICES)[number]["id"]

const FLAGS = [
  { id: "announcement", label: "Announcement bar", default: false },
  { id: "annual", label: "Annual pricing", default: false },
  { id: "onboarding", label: "New onboarding", default: true },
] as const

type FlagId = (typeof FLAGS)[number]["id"]

const TOKENS = ["background", "foreground", "primary", "muted", "border"]

/** The readouts the bar shows, each of which the settings can hide */
const READOUTS = [
  { id: "performance", label: "Performance", icon: <ActivityIcon /> },
  { id: "viewport", label: "Viewport", icon: <MonitorSmartphoneIcon /> },
] as const

type ReadoutId = (typeof READOUTS)[number]["id"]

/**
 * The dock's shape and its buttons', as the toolbar draws them at this
 * scale: 40px buttons in an 8px padding, a squircle where the browser draws
 * corner shapes, each button's corner the dock's less its padding
 */
const DOCK_SHAPE =
  "rounded-[22px] supports-[corner-shape:squircle]:rounded-[28px] supports-[corner-shape:squircle]:[corner-shape:squircle]"
const BUTTON_SHAPE =
  "rounded-[14px] supports-[corner-shape:squircle]:rounded-[20px] supports-[corner-shape:squircle]:[corner-shape:squircle]"

/** A control in the dock: muted until hovered, filled while what it opens is open */
const DOCK_BUTTON = cn(
  "relative flex h-10 shrink-0 items-center justify-center hover:bg-muted hover:text-foreground aria-pressed:bg-muted aria-pressed:text-foreground",
  BUTTON_SHAPE
)

/**
 * The visitor's real frame rate, sampled twice a second, while `element` is
 * on screen
 */
function useFps(element: React.RefObject<HTMLElement | null>) {
  const [samples, setSamples] = React.useState<number[]>([])

  React.useEffect(() => {
    const node = element.current
    if (!node) return
    let frame = 0
    let frames = 0
    let since = performance.now()

    const tick = (now: number) => {
      frames += 1
      if (now - since >= 500) {
        const fps = Math.round((frames * 1000) / (now - since))
        setSamples((previous) => [...previous.slice(-29), fps])
        frames = 0
        since = now
      }
      frame = requestAnimationFrame(tick)
    }

    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (entry.isIntersecting) {
        frames = 0
        since = performance.now()
        frame = requestAnimationFrame(tick)
      }
    })
    observer.observe(node)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [element])

  return samples
}

/**
 * The page's JS heap (where the browser reports it) and its DOM nodes, read
 * once a second while `active`
 */
function usePageStats(active: boolean) {
  const [stats, setStats] = React.useState<{
    heap?: number
    nodes?: number
  }>({})

  React.useEffect(() => {
    if (!active) return
    const read = () => {
      const memory = (
        performance as Performance & { memory?: { usedJSHeapSize: number } }
      ).memory
      setStats({
        heap: memory && Math.round(memory.usedJSHeapSize / 1024 / 1024),
        nodes: document.getElementsByTagName("*").length,
      })
    }
    read()
    const interval = setInterval(read, 1000)
    return () => clearInterval(interval)
  }, [active])

  return stats
}

const noSubscription = () => () => {}

/** False on the server and while hydrating, so the theme isn't guessed */
function useHydrated() {
  return React.useSyncExternalStore(
    noSubscription,
    () => true,
    () => false
  )
}

type Playground = {
  open: ToolId | null
  toggle: (id: ToolId) => void
  close: () => void
  performanceOpen: boolean
  togglePerformance: () => void
  device: DeviceId
  setDevice: (id: DeviceId) => void
  cycleDevice: () => void
  flags: Record<FlagId, boolean>
  setFlag: (id: FlagId, on: boolean) => void
  readouts: Record<ReadoutId, boolean>
  setReadout: (id: ReadoutId, on: boolean) => void
  mode: string | undefined
  setMode: (mode: string) => void
}

const PlaygroundContext = React.createContext<Playground | null>(null)

function usePlayground() {
  const value = React.useContext(PlaygroundContext)
  if (!value) throw new Error("Playground cards need a PlaygroundProvider")
  return value
}

/** The bar's state, shared by both cards */
export function PlaygroundProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const hydrated = useHydrated()
  const { resolvedTheme, setTheme } = useTheme()
  const [open, setOpen] = React.useState<ToolId | null>("viewport")
  const [performanceOpen, setPerformanceOpen] = React.useState(true)
  const [device, setDevice] = React.useState<DeviceId>("full")
  const [flags, setFlags] = React.useState(
    () =>
      Object.fromEntries(
        FLAGS.map((flag) => [flag.id, flag.default])
      ) as Record<FlagId, boolean>
  )
  const [readouts, setReadouts] = React.useState<Record<ReadoutId, boolean>>({
    performance: true,
    viewport: true,
  })

  const value: Playground = {
    open,
    toggle: (id) => setOpen((current) => (current === id ? null : id)),
    close: () => setOpen(null),
    performanceOpen,
    togglePerformance: () => setPerformanceOpen((current) => !current),
    device,
    setDevice,
    cycleDevice: () =>
      setDevice((current) => {
        const index = DEVICES.findIndex((item) => item.id === current)
        return DEVICES[(index + 1) % DEVICES.length].id
      }),
    flags,
    setFlag: (id, on) => setFlags((previous) => ({ ...previous, [id]: on })),
    readouts,
    setReadout: (id, on) =>
      setReadouts((previous) => ({ ...previous, [id]: on })),
    mode: hydrated ? resolvedTheme : undefined,
    setMode: setTheme,
  }

  return (
    <PlaygroundContext.Provider value={value}>
      {children}
    </PlaygroundContext.Provider>
  )
}

/** A window as the toolbelt draws one, at the close-up's scale */
function Window({
  tool,
  onClose,
  className,
  children,
}: {
  tool: { label: string; icon: React.ReactNode }
  onClose: () => void
  className?: string
  children: React.ReactNode
}) {
  return (
    <div
      role="dialog"
      aria-label={tool.label}
      className={cn(
        "absolute z-20 w-64 overflow-hidden rounded-xl border bg-background text-sm text-foreground shadow-md sm:w-72 dark:shadow-2xl",
        className
      )}
    >
      <div className="flex h-10 items-center justify-between gap-2 border-b bg-muted/50 pr-1.5 pl-3">
        <div className="flex items-center gap-2 text-muted-foreground [&_svg]:size-4">
          <GripVerticalIcon />
          {tool.icon}
          <span className="font-medium text-foreground">{tool.label}</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={`Close ${tool.label}`}
          className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground [&_svg]:size-3.5"
        >
          <XIcon />
        </button>
      </div>
      <div className="p-2">{children}</div>
    </div>
  )
}

/** A choice among a few, as the toolbelt's settings show them */
function Choice<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
}) {
  return (
    <div className="flex rounded-lg bg-muted p-0.5">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={cn(
            "flex-1 rounded-md px-2 py-1 text-muted-foreground",
            option.value === value &&
              "bg-background text-foreground shadow-sm dark:bg-foreground/15"
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

/** A row with a label and a switch, as the toolbelt's panels have them */
function SwitchRow({
  label,
  checked,
  onCheckedChange,
}: {
  label: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}) {
  return (
    <label className="flex items-center justify-between gap-3 rounded-lg px-2.5 py-2 hover:bg-muted">
      <span className="font-medium">{label}</span>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </label>
  )
}

/**
 * The dock at the close-up's scale, cut off by the card: its grip and the
 * separator after it first, as the toolbar puts them
 */
function BarFrame({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  return (
    <div
      role="toolbar"
      aria-label="Developer tools"
      className={cn(
        "absolute bottom-8 flex h-14 w-max items-center gap-1.5 border bg-background/80 p-2 text-sm text-muted-foreground shadow-md backdrop-blur-md dark:shadow-2xl",
        DOCK_SHAPE,
        className
      )}
    >
      <span
        aria-hidden="true"
        className="flex h-10 w-5 shrink-0 items-center justify-center text-muted-foreground/60 [&_svg]:size-4"
      >
        <GripVerticalIcon />
      </span>
      <Divider />
      {children}
    </div>
  )
}

const Divider = () => <span className="h-5 w-px shrink-0 bg-border" />

/** A readout's dot, filled in its colour once it has one */
const Dot = ({ className }: { className?: string }) => (
  <span className={cn("size-2 shrink-0 rounded-full", className)} />
)

/**
 * The bar's readouts, as the toolbar shows them: the frame rate and the
 * app's size, each a fixed length so the dock doesn't shift, its content
 * centred, with a separator between and after them. Those the settings hide
 * go
 */
function Readouts({
  fps,
  onPerformance,
  performancePressed,
  onViewport,
}: {
  fps?: number
  onPerformance?: () => void
  performancePressed?: boolean
  onViewport?: () => void
}) {
  const bar = usePlayground()
  const frame = DEVICES.find((item) => item.id === bar.device)!
  const shown = READOUTS.filter((readout) => bar.readouts[readout.id])
  const items: Record<ReadoutId, React.ReactNode> = {
    performance: (
      <button
        type="button"
        onClick={onPerformance}
        aria-pressed={performancePressed}
        aria-label="Performance"
        className={cn(
          DOCK_BUTTON,
          "gap-2 px-3 [min-inline-size:calc(6ch+2.75rem)]"
        )}
      >
        <Dot
          className={
            fps === undefined
              ? "bg-muted-foreground/40"
              : fps >= 50
                ? "bg-emerald-500"
                : fps >= 30
                  ? "bg-amber-500"
                  : "bg-red-500"
          }
        />
        <span className="text-foreground">{fps ?? "··"}</span>
        fps
      </button>
    ),
    viewport: (
      <button
        type="button"
        onClick={onViewport}
        aria-label="Viewport"
        className={cn(
          DOCK_BUTTON,
          "gap-2 px-3 [min-inline-size:calc(11ch+2rem)]"
        )}
      >
        <Dot
          className={
            bar.device === "full" ? "bg-muted-foreground/40" : "bg-primary"
          }
        />
        <span className="whitespace-pre text-foreground">
          {frame.width} × {frame.height}
        </span>
      </button>
    ),
  }
  if (shown.length === 0) return null
  return (
    <div className="flex items-center gap-1.5 font-mono whitespace-nowrap tabular-nums">
      {shown.map((readout, index) => (
        <React.Fragment key={readout.id}>
          {index > 0 && <Divider />}
          {items[readout.id]}
        </React.Fragment>
      ))}
      <Divider />
    </div>
  )
}

/**
 * The start of the bar, up close: live readouts, each opening its tool.
 * `details` adds a row of the page's stats to the Performance window
 */
export function ReadoutsCloseUp({ details = false }: { details?: boolean }) {
  const root = React.useRef<HTMLDivElement>(null)
  const samples = useFps(root)
  const fps = samples.at(-1)
  const stats = usePageStats(details)
  const bar = usePlayground()

  return (
    <div ref={root} className="relative h-full">
      {bar.performanceOpen && (
        <Window
          tool={TOOLS[0]}
          onClose={bar.togglePerformance}
          className="bottom-26 left-6 sm:left-10"
        >
          <div className="flex flex-col gap-2 p-1">
            <div className="flex items-baseline justify-between">
              <span className="text-muted-foreground">Frame rate</span>
              <span className="font-mono text-lg font-medium tabular-nums">
                {fps ?? "··"}{" "}
                <span className="text-sm text-muted-foreground">fps</span>
              </span>
            </div>
            {/* The Performance tool's own chart, two samples a second */}
            <FrameRateChart samples={samples} capacity={30} interval={500} />
            {details ? (
              <div className="grid grid-cols-3 gap-2 pt-1">
                {[
                  [
                    "Lowest",
                    samples.length ? Math.min(...samples) : undefined,
                    "fps",
                  ],
                  ["JS heap", stats.heap, "MB"],
                  ["DOM nodes", stats.nodes, ""],
                ].map(([label, value, unit]) => (
                  <div
                    key={label}
                    className="flex flex-col gap-1 rounded-lg bg-muted/60 px-2.5 py-2"
                  >
                    <span className="text-xs text-muted-foreground">
                      {label}
                    </span>
                    <span className="font-mono text-sm font-medium tabular-nums">
                      {value ?? "··"}{" "}
                      {unit && (
                        <span className="text-xs text-muted-foreground">
                          {unit}
                        </span>
                      )}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                Your browser, measured right now.
              </p>
            )}
          </div>
        </Window>
      )}

      <BarFrame className="left-6 sm:left-10">
        <Readouts
          fps={fps}
          onPerformance={bar.togglePerformance}
          performancePressed={bar.performanceOpen}
          onViewport={bar.cycleDevice}
        />
        {/* The rest of the bar, running off the card */}
        <div
          aria-hidden="true"
          className="flex items-center gap-1.5 [&_svg]:size-5"
        >
          {TOOLS.map((tool) => (
            <span key={tool.id} className={cn(DOCK_BUTTON, "w-10")}>
              {tool.icon}
            </span>
          ))}
          <Divider />
          <span className={cn(DOCK_BUTTON, "w-10")}>{SETTINGS.icon}</span>
        </div>
      </BarFrame>
    </div>
  )
}

/** The end of the bar, up close: a button per tool, each opening its window */
export function ToolsCloseUp() {
  const bar = usePlayground()
  const [flash, setFlash] = React.useState(false)
  const [captured, setCaptured] = React.useState(false)
  const flagsChanged = FLAGS.some((flag) => bar.flags[flag.id] !== flag.default)

  const capture = () => {
    setFlash(true)
    setCaptured(true)
    setTimeout(() => setFlash(false), 120)
    setTimeout(() => setCaptured(false), 1600)
  }

  const place = "right-6 bottom-26 sm:right-10"
  const tool = (id: Exclude<ToolId, "settings">) =>
    TOOLS.find((item) => item.id === id)!

  return (
    <div className="relative h-full">
      {bar.open === "viewport" && (
        <Window tool={tool("viewport")} onClose={bar.close} className={place}>
          {DEVICES.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={item.id === bar.device}
              onClick={() => bar.setDevice(item.id)}
              className={cn(
                "flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left hover:bg-muted",
                item.id === bar.device && "bg-muted"
              )}
            >
              <span className="font-medium">{item.label}</span>
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                {item.width} × {item.height}
              </span>
            </button>
          ))}
        </Window>
      )}

      {bar.open === "screenshot" && (
        <Window tool={tool("screenshot")} onClose={bar.close} className={place}>
          <div className="flex flex-col gap-2 p-1">
            <button
              type="button"
              onClick={capture}
              className="flex h-9 items-center justify-center gap-2 rounded-lg bg-primary font-medium text-primary-foreground hover:bg-primary/85 [&_svg]:size-4"
            >
              <CameraIcon />
              {captured ? "Snap!" : "Capture the page"}
            </button>
            <Link
              href="/demo"
              className="flex items-center justify-center gap-1 text-xs text-muted-foreground hover:text-foreground [&_svg]:size-3"
            >
              Copy a real PNG on the demo
              <ArrowRightIcon />
            </Link>
          </div>
        </Window>
      )}

      {bar.open === "tokens" && (
        <Window tool={tool("tokens")} onClose={bar.close} className={place}>
          <div className="flex flex-col gap-2 p-1">
            <Choice
              value={bar.mode === "light" ? "light" : "dark"}
              options={[
                { value: "light", label: "Light" },
                { value: "dark", label: "Dark" },
              ]}
              onChange={bar.setMode}
            />
            <div className="flex flex-wrap gap-1.5">
              {TOKENS.map((token) => (
                <span
                  key={token}
                  title={`--${token}`}
                  className="size-7 rounded-md ring-1 ring-border"
                  style={{ background: `var(--${token})` }}
                />
              ))}
            </div>
          </div>
        </Window>
      )}

      {bar.open === "flags" && (
        <Window tool={tool("flags")} onClose={bar.close} className={place}>
          {FLAGS.map((flag) => (
            <SwitchRow
              key={flag.id}
              label={flag.label}
              checked={bar.flags[flag.id]}
              onCheckedChange={(on) => bar.setFlag(flag.id, on)}
            />
          ))}
        </Window>
      )}

      {bar.open === "settings" && (
        <Window tool={SETTINGS} onClose={bar.close} className={place}>
          {/* The settings' Readouts page: a switch each */}
          <p className="px-2.5 pt-1 pb-0.5 text-xs text-muted-foreground">
            Readouts
          </p>
          {READOUTS.map((readout) => (
            <SwitchRow
              key={readout.id}
              label={readout.label}
              checked={bar.readouts[readout.id]}
              onCheckedChange={(on) => bar.setReadout(readout.id, on)}
            />
          ))}
        </Window>
      )}

      <BarFrame className="right-6 sm:right-10">
        {/* The start of the bar, running off the card */}
        <div aria-hidden="true" className="pointer-events-none flex">
          <Readouts />
        </div>
        <div className="flex items-center gap-1.5 [&_svg]:size-5">
          {TOOLS.map((item) => {
            const active =
              (item.id === "flags" && flagsChanged) ||
              (item.id === "viewport" && bar.device !== "full")
            const pressed =
              item.id === "performance"
                ? bar.performanceOpen
                : bar.open === item.id
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={pressed}
                aria-label={item.label}
                title={item.label}
                onClick={() =>
                  item.id === "performance"
                    ? bar.togglePerformance()
                    : bar.toggle(item.id)
                }
                className={cn(DOCK_BUTTON, "group w-10")}
              >
                {item.icon}
                {active && (
                  // Ringed in what's behind it, so it shows on a filled button
                  <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-primary ring-2 ring-background group-aria-pressed:ring-muted" />
                )}
              </button>
            )
          })}
          <Divider />
          <button
            type="button"
            aria-pressed={bar.open === "settings"}
            aria-label="Settings"
            title="Settings"
            onClick={() => bar.toggle("settings")}
            className={cn(DOCK_BUTTON, "w-10")}
          >
            <EllipsisVerticalIcon />
          </button>
        </div>
      </BarFrame>

      {/* The screenshot's flash */}
      <div
        className={cn(
          "pointer-events-none absolute inset-0 z-30 bg-white opacity-0 transition-opacity duration-300",
          flash && "opacity-70 duration-0"
        )}
      />
    </div>
  )
}
