"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { IconPlaceholder } from "@/components/icon-placeholder"

import { cn } from "@/lib/utils"
import { Button } from "@/registry/toolbelt/primitives/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/registry/toolbelt/primitives/input-group"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/registry/toolbelt/primitives/select"
import { usePersistedState } from "@/registry/toolbelt/state/use-persisted-state"
import {
  TOOLBELT_BACKDROP_CLASS,
  TOOLBELT_BACKDROP_STYLE,
  TOOLBELT_BAR_SIZE,
  TOOLBELT_FRAME_ATTRIBUTE,
  TOOLBELT_UI_ATTRIBUTE,
  ToolbeltTip,
  ToolbeltTool,
  useToolbelt,
  useToolbeltSpace,
  type ToolDisplay,
} from "@/registry/toolbelt/toolbar/toolbelt"

/**
 * The Viewport tool: shows the app at a device's size, centred beside the bar
 * and scaled down to fit, with grips on its sides to drag it to any size, as
 * in Chrome's device mode.
 *
 * The app is shown in a same-origin iframe of the current page rather than by
 * resizing the page itself, because media queries (and so every responsive
 * class) follow the browser window: only an iframe gives them the device's
 * width. The page in the frame renders no toolbelt of its own. The frame
 * starts at the URL the page had when it was framed.
 */

type ViewportFrame = { width: number; height: number }

type ViewportDevice = ViewportFrame & {
  name: string
  /** The heading it's listed under */
  group: string
}

type ViewportBreakpoint = { name: string; minWidth: number }

/** CSS-pixel sizes of common devices, in portrait */
const VIEWPORT_DEVICES: ViewportDevice[] = [
  { group: "Phone", name: "iPhone SE", width: 375, height: 667 },
  { group: "Phone", name: "iPhone 16", width: 393, height: 852 },
  { group: "Phone", name: "iPhone 16 Pro Max", width: 440, height: 956 },
  { group: "Phone", name: "Pixel 9", width: 412, height: 923 },
  { group: "Tablet", name: "iPad Mini", width: 768, height: 1024 },
  { group: "Tablet", name: "iPad Air", width: 820, height: 1180 },
  { group: "Tablet", name: "iPad Pro 13″", width: 1032, height: 1376 },
  { group: "Desktop", name: "Laptop", width: 1280, height: 800 },
  { group: "Desktop", name: "Desktop", width: 1440, height: 900 },
  { group: "Desktop", name: "Full HD", width: 1920, height: 1080 },
]

/** Tailwind's default breakpoints */
const VIEWPORT_BREAKPOINTS: ViewportBreakpoint[] = [
  { name: "sm", minWidth: 640 },
  { name: "md", minWidth: 768 },
  { name: "lg", minWidth: 1024 },
  { name: "xl", minWidth: 1280 },
  { name: "2xl", minWidth: 1536 },
]

/** The smallest and largest side a frame can have, in px */
const FRAME_SIZE = { min: 240, max: 3840 }

/** Space kept around the frame for its grips */
const FRAME_MARGIN = 28

/** Space between the frame and a grip's hit area */
const GRIP_GAP = 4
/** A grip's hit area across its side, and the grip drawn in it */
const GRIP_HIT = 16
const GRIP = { thickness: 5, length: 40 }

/** How far inside the frame its size shows, from the side being dragged */
const SIZE_LABEL_INSET = 8

const clampSize = (size: number) =>
  Math.round(Math.min(FRAME_SIZE.max, Math.max(FRAME_SIZE.min, size)))

const sameSize = (a: ViewportFrame, b: ViewportFrame) =>
  a.width === b.width && a.height === b.height

/** The widest breakpoint a width reaches, or "base" below them all */
const breakpointAt = (width: number, breakpoints: ViewportBreakpoint[]) =>
  breakpoints
    .filter((breakpoint) => width >= breakpoint.minWidth)
    .sort((a, b) => b.minWidth - a.minWidth)[0]?.name ?? "base"

/**
 * Where a frame lands in the page beside the bar: centred, and scaled down
 * when it doesn't fit
 */
function fitFrame(
  frame: ViewportFrame,
  space: { width: number; height: number }
) {
  const available = {
    width: space.width - FRAME_MARGIN * 2,
    height: space.height - FRAME_MARGIN * 2,
  }
  const scale = Math.min(
    1,
    available.width / frame.width,
    available.height / frame.height
  )
  return {
    scale,
    x: FRAME_MARGIN + Math.max(0, (available.width - frame.width * scale) / 2),
    y:
      FRAME_MARGIN + Math.max(0, (available.height - frame.height * scale) / 2),
  }
}

/**
 * The framed size, shared by every part of the tool; null for the full window.
 * `defaultFrame` is the size until one is picked
 */
function useViewportFrame(defaultFrame: ViewportFrame | null = null) {
  const { storageKey } = useToolbelt()
  return usePersistedState<ViewportFrame | null>(
    `${storageKey}:viewport`,
    defaultFrame
  )
}

/** The app's size as the bar shows it: the frame, or the page beside the bar */
function ViewportReadout({
  defaultFrame = null,
}: {
  /** The same as the tool's */
  defaultFrame?: ViewportFrame | null
}) {
  const [frame] = useViewportFrame(defaultFrame)
  const space = useToolbeltSpace()
  if (!space) return null
  const size = frame ?? space
  // One length along the text, with room for four digits a side, so
  // resizing doesn't shift the bar; shorter sizes leave that room on both
  // sides, centred. The dot, filled while framed, its gap, two 4ch sides and
  // " × " between them: 11ch and a gap. At least that, as down a side bar the
  // × turns upright and takes more room
  return (
    <span className="flex items-center justify-center gap-1.5 [min-inline-size:calc(11ch+0.75rem)]">
      <span
        className={cn(
          "size-1.5 shrink-0 rounded-full",
          frame ? "bg-primary" : "bg-muted-foreground/40"
        )}
      />
      {/* Its spaces kept, which a flex row would trim */}
      <span className="whitespace-pre">
        {size.width} × {size.height}
      </span>
    </span>
  )
}

/** A side of the frame as a number input, committed on Enter or blur */
function SideInput({
  label,
  value,
  placeholder,
  onCommit,
}: {
  label: string
  value: number | undefined
  placeholder: number
  onCommit: (value: number) => void
}) {
  const commit = (input: HTMLInputElement) => {
    const next = Number.parseInt(input.value, 10)
    if (Number.isNaN(next)) {
      input.value = value?.toString() ?? ""
      return
    }
    const clamped = clampSize(next)
    input.value = clamped.toString()
    if (clamped !== value) onCommit(clamped)
  }

  return (
    <InputGroup className="h-7">
      <InputGroupAddon>
        <InputGroupText className="text-xs">{label}</InputGroupText>
      </InputGroupAddon>
      <InputGroupInput
        // Remounts when the frame changes elsewhere, so it shows the new size
        key={value ?? "none"}
        type="number"
        inputMode="numeric"
        min={FRAME_SIZE.min}
        max={FRAME_SIZE.max}
        defaultValue={value}
        placeholder={placeholder.toString()}
        aria-label={label === "W" ? "Width" : "Height"}
        className="font-mono text-xs tabular-nums"
        onBlur={(e) => commit(e.currentTarget)}
        onKeyDown={(e) => {
          if (e.key === "Enter") commit(e.currentTarget)
        }}
      />
    </InputGroup>
  )
}

const FULL_WINDOW = "window"
const CUSTOM = "custom"

const deviceKey = (device: ViewportDevice) =>
  `${device.name}:${device.width}x${device.height}`

/** Picks a device or size, and shows where the frame stands */
function ViewportPanel({
  devices = VIEWPORT_DEVICES,
  breakpoints = VIEWPORT_BREAKPOINTS,
  defaultFrame = null,
}: {
  devices?: ViewportDevice[]
  breakpoints?: ViewportBreakpoint[]
  /** The same as the tool's */
  defaultFrame?: ViewportFrame | null
}) {
  const [frame, setFrame] = useViewportFrame(defaultFrame)
  const space = useToolbeltSpace()
  const fullWindow = space ?? { width: 1280, height: 800 }
  // Matches a device in either orientation
  const device =
    frame &&
    devices.find(
      (d) =>
        sameSize(d, frame) ||
        sameSize(d, { width: frame.height, height: frame.width })
    )
  const selected =
    frame === null ? FULL_WINDOW : device ? deviceKey(device) : CUSTOM
  const groups = [...new Set(devices.map((d) => d.group))]
  const items = [
    { value: FULL_WINDOW, label: "Full window" },
    ...devices.map((d) => ({ value: deviceKey(d), label: d.name })),
    {
      value: CUSTOM,
      label:
        frame && !device ? `Custom ${frame.width} × ${frame.height}` : "Custom",
    },
  ]
  const size = frame ?? fullWindow
  const scale = frame && space ? fitFrame(frame, space).scale : 1

  return (
    <div className="flex flex-col gap-3 p-3">
      <div className="flex items-center gap-1.5">
        <Select
          items={items}
          value={selected}
          onValueChange={(value) => {
            if (value === FULL_WINDOW) setFrame(null)
            else if (value === CUSTOM) setFrame(frame ?? fullWindow)
            else {
              const next = devices.find((d) => deviceKey(d) === value)
              if (next) setFrame({ width: next.width, height: next.height })
            }
          }}
        >
          <SelectTrigger size="sm" className="min-w-0 flex-1 text-xs">
            <SelectValue />
          </SelectTrigger>
          {/* Marked as the toolbelt's, though it renders outside the window */}
          <SelectContent
            {...{ [TOOLBELT_UI_ATTRIBUTE]: "" }}
            alignItemWithTrigger={false}
            align="start"
          >
            <SelectGroup>
              <SelectItem value={FULL_WINDOW} className="text-xs">
                Full window
              </SelectItem>
            </SelectGroup>
            {groups.map((group) => (
              <React.Fragment key={group}>
                <SelectSeparator />
                <SelectGroup>
                  <SelectLabel>{group}</SelectLabel>
                  {devices
                    .filter((d) => d.group === group)
                    .map((d) => (
                      <SelectItem
                        key={deviceKey(d)}
                        value={deviceKey(d)}
                        className="text-xs"
                      >
                        {d.name}
                        <span className="ml-auto font-mono text-muted-foreground tabular-nums">
                          {d.width} × {d.height}
                        </span>
                      </SelectItem>
                    ))}
                </SelectGroup>
              </React.Fragment>
            ))}
            <SelectSeparator />
            <SelectGroup>
              <SelectItem value={CUSTOM} className="text-xs">
                Custom
              </SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
        <ToolbeltTip content="Rotate">
          <Button
            variant="outline"
            size="icon-sm"
            disabled={!frame}
            onClick={() =>
              frame && setFrame({ width: frame.height, height: frame.width })
            }
            aria-label="Rotate"
          >
            <IconPlaceholder
              lucide="RotateCcwSquareIcon"
              tabler="IconRotate2"
              hugeicons="RotateLeft01Icon"
              phosphor="DeviceRotateIcon"
              remixicon="RiAnticlockwise2Line"
            />
          </Button>
        </ToolbeltTip>
      </div>
      <div className="flex items-center gap-1.5">
        <SideInput
          label="W"
          value={frame?.width}
          placeholder={fullWindow.width}
          onCommit={(width) => setFrame({ ...size, width })}
        />
        <span className="text-xs text-muted-foreground">×</span>
        <SideInput
          label="H"
          value={frame?.height}
          placeholder={fullWindow.height}
          onCommit={(height) => setFrame({ ...size, height })}
        />
      </div>
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        {/* The breakpoint, as a badge */}
        <span className="inline-flex h-5 shrink-0 items-center rounded-4xl bg-secondary px-2 font-mono text-xs font-medium whitespace-nowrap text-secondary-foreground">
          {breakpointAt(size.width, breakpoints)}
        </span>
        {scale < 1 ? `Shown at ${Math.round(scale * 100)} %` : "Actual size"}
      </div>
    </div>
  )
}

type Side = "left" | "right" | "top" | "bottom"

type Drag = {
  side: Side
  pointer: number
  frame: ViewportFrame
  scale: number
}

/**
 * The framed app: a backdrop over the page, the iframe centred on it at the
 * frame's size and scaled to fit, its size above it and a grip on each side.
 * Rendered into the toolbelt's window layer, below every window.
 */
function ViewportStage({
  frame,
  onFrameChange,
}: {
  frame: ViewportFrame
  onFrameChange: (frame: ViewportFrame) => void
}) {
  const { windowLayer, settings } = useToolbelt()
  const space = useToolbeltSpace()
  // The page's URL when it was framed; resizing keeps the frame's page as is
  const [src] = React.useState(() => window.location.href)
  const [dragging, setDragging] = React.useState<Side | null>(null)
  const drag = React.useRef<Drag | null>(null)

  // The page under the backdrop shouldn't scroll along with the wheel
  React.useLayoutEffect(() => {
    const root = document.documentElement
    const previous = root.style.overflow
    root.style.overflow = "hidden"
    return () => {
      root.style.overflow = previous
    }
  }, [])

  if (!windowLayer || !space) return null

  const size = frame
  const fitted = fitFrame(size, space)
  const { scale } = fitted
  // The backdrop runs on under the dock to the page's edge, so the page
  // doesn't show around the dock; on the top or left that moves its origin
  const x = fitted.x + (settings.position === "left" ? TOOLBELT_BAR_SIZE : 0)
  const y = fitted.y + (settings.position === "top" ? TOOLBELT_BAR_SIZE : 0)
  const width = size.width * scale
  const height = size.height * scale

  // The frame stays centred, so a side moves half of what the frame grows:
  // the size changes by twice the drag, at the scale the drag started at,
  // which keeps the grip under the pointer
  const resized = (e: React.PointerEvent, current: Drag) => {
    const horizontal = current.side === "left" || current.side === "right"
    const outward =
      current.side === "right" || current.side === "bottom" ? 1 : -1
    const moved =
      ((horizontal ? e.clientX : e.clientY) - current.pointer) * outward
    const side = clampSize(
      (horizontal ? current.frame.width : current.frame.height) +
        (moved * 2) / current.scale
    )
    return horizontal
      ? { ...current.frame, width: side }
      : { ...current.frame, height: side }
  }

  const onPointerDown =
    (side: Side) => (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.button !== 0) return
      const horizontal = side === "left" || side === "right"
      drag.current = {
        side,
        pointer: horizontal ? e.clientX : e.clientY,
        frame: size,
        scale,
      }
      e.currentTarget.setPointerCapture(e.pointerId)
      setDragging(side)
    }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    // Saved as it changes, so the bar's readout follows the drag
    if (drag.current) onFrameChange(resized(e, drag.current))
  }

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return
    onFrameChange(resized(e, drag.current))
    drag.current = null
    setDragging(null)
  }

  // Each grip's hit area, centred on its side, just outside the frame
  const grips: Record<Side, React.CSSProperties> = {
    left: {
      left: x - GRIP_GAP - GRIP_HIT,
      top: y + height / 2 - GRIP.length,
      width: GRIP_HIT,
      height: GRIP.length * 2,
    },
    right: {
      left: x + width + GRIP_GAP,
      top: y + height / 2 - GRIP.length,
      width: GRIP_HIT,
      height: GRIP.length * 2,
    },
    top: {
      left: x + width / 2 - GRIP.length,
      top: y - GRIP_GAP - GRIP_HIT,
      width: GRIP.length * 2,
      height: GRIP_HIT,
    },
    bottom: {
      left: x + width / 2 - GRIP.length,
      top: y + height + GRIP_GAP,
      width: GRIP.length * 2,
      height: GRIP_HIT,
    },
  }

  // Where the size shows while a side is dragged: inside the frame, beside
  // that side's grip
  const sizeLabel: Record<Side, React.CSSProperties> = {
    left: {
      left: x + SIZE_LABEL_INSET,
      top: y + height / 2,
      translate: "0 -50%",
    },
    right: {
      left: x + width - SIZE_LABEL_INSET,
      top: y + height / 2,
      translate: "-100% -50%",
    },
    top: {
      left: x + width / 2,
      top: y + SIZE_LABEL_INSET,
      translate: "-50% 0",
    },
    bottom: {
      left: x + width / 2,
      top: y + height - SIZE_LABEL_INSET,
      translate: "-50% -100%",
    },
  }

  return createPortal(
    <div
      data-slot="viewport-stage"
      // The toolbelt's backdrop, whose dot grid sets the frame's edge off
      className={cn(
        "pointer-events-auto absolute inset-0",
        TOOLBELT_BACKDROP_CLASS
      )}
      style={{
        ...TOOLBELT_BACKDROP_STYLE,
        zIndex: 0,
        [settings.position]: -TOOLBELT_BAR_SIZE,
      }}
    >
      <div
        className="absolute overflow-hidden rounded-md bg-background shadow-xl ring-1 ring-border"
        style={{ left: x, top: y, width, height }}
      >
        <iframe
          {...{ [TOOLBELT_FRAME_ATTRIBUTE]: "" }}
          src={src}
          title="App at the viewport's size"
          className="block origin-top-left border-0"
          style={{
            width: size.width,
            height: size.height,
            transform: `scale(${scale})`,
          }}
        />
      </div>
      {(Object.keys(grips) as Side[]).map((side) => {
        const horizontal = side === "left" || side === "right"
        return (
          <div
            key={side}
            aria-hidden="true"
            className={cn(
              "group absolute flex touch-none items-center justify-center",
              horizontal ? "cursor-ew-resize" : "cursor-ns-resize"
            )}
            style={grips[side]}
            onPointerDown={onPointerDown(side)}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            <div
              className={cn(
                "rounded-full bg-muted-foreground/40 group-hover:bg-muted-foreground",
                dragging === side && "bg-foreground group-hover:bg-foreground"
              )}
              style={
                horizontal
                  ? { width: GRIP.thickness, height: GRIP.length }
                  : { width: GRIP.length, height: GRIP.thickness }
              }
            />
          </div>
        )
      })}
      {/* The frame's size while a grip is dragged, inside the frame by it */}
      {dragging && (
        <span
          aria-hidden="true"
          data-slot="viewport-size"
          className="pointer-events-none absolute z-10 rounded-sm border bg-background/90 px-1 font-mono text-[0.625rem] text-muted-foreground tabular-nums shadow-sm"
          style={sizeLabel[dragging]}
        >
          {size.width} × {size.height}
        </span>
      )}
      {/* Holds the resize cursor, and keeps the iframe from taking the
          pointer, while a grip is dragged */}
      {dragging && (
        <div
          className={cn(
            "absolute inset-0",
            dragging === "left" || dragging === "right"
              ? "cursor-ew-resize"
              : "cursor-ns-resize"
          )}
        />
      )}
    </div>,
    windowLayer
  )
}

/**
 * The Viewport tool for the toolbelt's bar: its button and window, and the
 * framed app while a size is picked. Pass `devices` and `breakpoints` to match
 * your project, and `defaultFrame` to open framed at a size (pass it to
 * `ViewportReadout` too).
 */
function ViewportTool({
  id = "viewport",
  label = "Viewport",
  icon = (
    <IconPlaceholder
      lucide="MonitorSmartphoneIcon"
      tabler="IconDevices"
      hugeicons="ComputerPhoneSyncIcon"
      phosphor="DevicesIcon"
      remixicon="RiDeviceLine"
    />
  ),
  display = "window",
  devices = VIEWPORT_DEVICES,
  breakpoints = VIEWPORT_BREAKPOINTS,
  defaultFrame = null,
}: {
  id?: string
  label?: string
  icon?: React.ReactNode
  /** In a draggable window, or a popover off its button */
  display?: ToolDisplay
  devices?: ViewportDevice[]
  breakpoints?: ViewportBreakpoint[]
  /** The size the app is framed at until one is picked; null for the full window */
  defaultFrame?: ViewportFrame | null
}) {
  const [frame, setFrame] = useViewportFrame(defaultFrame)
  const { isToolShown, windowLayer } = useToolbelt()
  return (
    <>
      <ToolbeltTool
        id={id}
        label={label}
        icon={icon}
        display={display}
        width={320}
        // A window's height includes its title bar; a popover fits its content
        height={display === "window" ? 160 : undefined}
        // The app is framed rather than filling the window
        active={frame !== null}
      >
        <ViewportPanel
          devices={devices}
          breakpoints={breakpoints}
          defaultFrame={defaultFrame}
        />
      </ToolbeltTool>
      {/* Hidden in the settings, the tool can't unframe the app, so it shows
          the app whole until it's back. Mounted once there's a window layer,
          so only in the browser, even when framed by default */}
      {frame && isToolShown(id) && windowLayer && (
        <ViewportStage frame={frame} onFrameChange={setFrame} />
      )}
    </>
  )
}

export {
  ViewportTool,
  ViewportPanel,
  ViewportReadout,
  useViewportFrame,
  VIEWPORT_DEVICES,
  VIEWPORT_BREAKPOINTS,
  type ViewportFrame,
  type ViewportDevice,
  type ViewportBreakpoint,
}
