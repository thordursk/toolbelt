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

const FRAME_SIZE = { min: 240, max: 3840 }

const FRAME_MARGIN = 28

const GRIP_GAP = 4
const GRIP_HIT = 16
const GRIP = { thickness: 5, length: 40 }

const SIZE_LABEL_INSET = 8

const clampSize = (size: number) =>
  Math.round(Math.min(FRAME_SIZE.max, Math.max(FRAME_SIZE.min, size)))

const sameSize = (a: ViewportFrame, b: ViewportFrame) =>
  a.width === b.width && a.height === b.height

const breakpointAt = (width: number, breakpoints: ViewportBreakpoint[]) =>
  breakpoints
    .filter((breakpoint) => width >= breakpoint.minWidth)
    .sort((a, b) => b.minWidth - a.minWidth)[0]?.name ?? "base"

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
  return (
    <span className="flex items-center justify-center gap-1.5 [min-inline-size:calc(11ch+0.75rem)]">
      <span
        className={cn(
          "size-1.5 shrink-0 rounded-full",
          frame ? "bg-primary" : "bg-muted-foreground/40"
        )}
      />
      <span className="whitespace-pre">
        {size.width} × {size.height}
      </span>
    </span>
  )
}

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

function ViewportStage({
  frame,
  onFrameChange,
}: {
  frame: ViewportFrame
  onFrameChange: (frame: ViewportFrame) => void
}) {
  const { windowLayer, settings } = useToolbelt()
  const space = useToolbeltSpace()
  const [src] = React.useState(() => window.location.href)
  const [dragging, setDragging] = React.useState<Side | null>(null)
  const drag = React.useRef<Drag | null>(null)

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
  const x = fitted.x + (settings.position === "left" ? TOOLBELT_BAR_SIZE : 0)
  const y = fitted.y + (settings.position === "top" ? TOOLBELT_BAR_SIZE : 0)
  const width = size.width * scale
  const height = size.height * scale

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
    if (drag.current) onFrameChange(resized(e, drag.current))
  }

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return
    onFrameChange(resized(e, drag.current))
    drag.current = null
    setDragging(null)
  }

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
        height={display === "window" ? 160 : undefined}
        active={frame !== null}
      >
        <ViewportPanel
          devices={devices}
          breakpoints={breakpoints}
          defaultFrame={defaultFrame}
        />
      </ToolbeltTool>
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
