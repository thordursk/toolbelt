"use client"

import * as React from "react"
import { IconPlaceholder } from "@/components/icon-placeholder"
import { domToCanvas } from "modern-screenshot"

import { Button } from "@/registry/toolbelt/primitives/button"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/registry/toolbelt/primitives/toggle-group"
import { usePersistedState } from "@/registry/toolbelt/state/use-persisted-state"
import {
  TOOLBELT_RESERVED_SIZE,
  TOOLBELT_FRAME_ATTRIBUTE,
  ToolbeltTool,
  isToolbeltUi,
  useToolbelt,
  type ToolbeltSettings,
  type ToolDisplay,
} from "@/registry/toolbelt/toolbar/toolbelt"
import {
  ToolbeltPicker,
  describeElement,
} from "@/registry/toolbelt/toolbar/toolbelt-picker"

/** What's on screen, the whole page, or one element picked on it */
type ScreenshotArea = "screen" | "page" | "element"

const AREAS: { value: ScreenshotArea; label: string }[] = [
  { value: "screen", label: "Screen" },
  { value: "page", label: "Full page" },
  { value: "element", label: "Element" },
]

const RESULT_MS = 2000

type Rect = { x: number; y: number; width: number; height: number }

type Shot = { blob: Blob; name: string }

const findFrame = () =>
  document.querySelector<HTMLIFrameElement>(
    `iframe[${TOOLBELT_FRAME_ATTRIBUTE}]`
  )

const isTransparent = (color: string) =>
  color === "transparent" || color === "rgba(0, 0, 0, 0)"

function backgroundOf(doc: Document) {
  const view = doc.defaultView ?? window
  for (const element of [doc.body, doc.documentElement]) {
    const color = view.getComputedStyle(element).backgroundColor
    if (!isTransparent(color)) return color
  }
  return "white"
}

function fileName(location: Location, width: number, height: number) {
  const path = location.pathname.replace(/\/+$/, "").replace(/[^\w-]+/g, "-")
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, "0")
  const time =
    `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-` +
    `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`
  return `${location.hostname}${path}_${width}x${height}_${time}.png`
}

type Point = { x: number; y: number }

type PinnedPosition = "fixed" | "sticky"

const SHIFT_ATTRIBUTE = "data-toolbelt-shift"

const UNSTICK_ATTRIBUTE = "data-toolbelt-unstick"

const UNSTICK_CSS = `[${UNSTICK_ATTRIBUTE}] { position: relative !important; inset: auto !important; transition: none !important; }`

const OVERFLOWS_THAT_SHOW = ["visible", "clip"]

function pinnedShift(
  position: PinnedPosition,
  live: Point,
  still: Point,
  scroll: Point
): Point {
  if (position === "fixed") return { x: scroll.x, y: scroll.y }
  return { x: live.x - still.x, y: live.y - still.y }
}

function applyPinnedShift(
  style: CSSStyleDeclaration,
  position: PinnedPosition,
  shift: Point
) {
  if (position === "fixed") {
    style.top = `${(parseFloat(style.top) || 0) + shift.y}px`
    style.left = `${(parseFloat(style.left) || 0) + shift.x}px`
  } else {
    style.position = "relative"
    style.top = `${shift.y}px`
    style.left = `${shift.x}px`
  }
  style.bottom = "auto"
  style.right = "auto"
}

const pointOf = (rect: DOMRect): Point => ({ x: rect.left, y: rect.top })

function unstuckPoint(element: HTMLElement) {
  element.setAttribute(UNSTICK_ATTRIBUTE, "")
  const point = pointOf(element.getBoundingClientRect())
  element.removeAttribute(UNSTICK_ATTRIBUTE)
  return point
}

function scrollsWithPage(element: Element, view: Window) {
  const root = element.ownerDocument
  for (
    let parent = element.parentElement;
    parent && parent !== root.body && parent !== root.documentElement;
    parent = parent.parentElement
  ) {
    const style = view.getComputedStyle(parent)
    if (
      !OVERFLOWS_THAT_SHOW.includes(style.overflowX) ||
      !OVERFLOWS_THAT_SHOW.includes(style.overflowY)
    )
      return false
  }
  return true
}

function markPinned(doc: Document, scroll: Point) {
  const view = doc.defaultView ?? window
  const marked: Element[] = []
  const unstick = doc.createElement("style")
  unstick.textContent = UNSTICK_CSS
  doc.head.append(unstick)
  for (const element of doc.body.querySelectorAll("*")) {
    if (!(element instanceof view.HTMLElement) || isToolbeltUi(element))
      continue
    const position = view.getComputedStyle(element).position
    if (position !== "fixed" && position !== "sticky") continue
    if (position === "fixed" && element.offsetParent !== null) continue
    if (position === "sticky" && !scrollsWithPage(element, view)) continue
    const live = pointOf(element.getBoundingClientRect())
    const still = position === "sticky" ? unstuckPoint(element) : live
    const shift = pinnedShift(position, live, still, scroll)
    if (shift.x === 0 && shift.y === 0) continue
    element.setAttribute(SHIFT_ATTRIBUTE, `${shift.x} ${shift.y}`)
    marked.push(element)
  }
  unstick.remove()
  return () =>
    marked.forEach((element) => element.removeAttribute(SHIFT_ATTRIBUTE))
}

function shiftPinnedClone(cloned: Node) {
  if (cloned.nodeType !== Node.ELEMENT_NODE) return
  const element = cloned as HTMLElement
  const mark = element.getAttribute(SHIFT_ATTRIBUTE)
  if (mark === null) return
  element.removeAttribute(SHIFT_ATTRIBUTE)
  const style = element.style
  const [x, y] = mark.split(" ").map(Number)
  const position = style.position === "fixed" ? "fixed" : "sticky"
  applyPinnedShift(style, position, { x, y })
}

function reservedInsets(settings: ToolbeltSettings) {
  const insets = { top: 0, right: 0, bottom: 0, left: 0 }
  if (settings.reserveSpace) insets[settings.position] = TOOLBELT_RESERVED_SIZE
  return insets
}

async function capture(
  area: Exclude<ScreenshotArea, "element">,
  settings: ToolbeltSettings
): Promise<Shot> {
  const frame = findFrame()
  const doc = frame?.contentDocument ?? document
  const view = frame?.contentWindow ?? window
  const root = doc.documentElement
  const page = {
    width: root.clientWidth,
    height: Math.max(root.scrollHeight, doc.body.scrollHeight),
  }
  const scale = window.devicePixelRatio

  const unmark =
    area === "screen"
      ? markPinned(doc, { x: view.scrollX, y: view.scrollY })
      : () => {}
  const canvas = await domToCanvas(root, {
    width: page.width,
    height: page.height,
    scale,
    backgroundColor: backgroundOf(doc),
    filter: (node) => !isToolbeltUi(node),
    onCloneEachNode: area === "screen" ? shiftPinnedClone : null,
  }).finally(unmark)

  const insets = frame
    ? { top: 0, right: 0, bottom: 0, left: 0 }
    : reservedInsets(settings)
  const rect: Rect =
    area === "screen"
      ? {
          x: view.scrollX,
          y: view.scrollY,
          width: view.innerWidth,
          height: view.innerHeight,
        }
      : {
          x: insets.left,
          y: insets.top,
          width: page.width - insets.left - insets.right,
          height: page.height - insets.top - insets.bottom,
        }
  rect.width = Math.min(rect.width, page.width - rect.x)
  rect.height = Math.min(rect.height, page.height - rect.y)

  const cropped = document.createElement("canvas")
  cropped.width = Math.round(rect.width * scale)
  cropped.height = Math.round(rect.height * scale)
  cropped
    .getContext("2d")
    ?.drawImage(
      canvas,
      rect.x * scale,
      rect.y * scale,
      cropped.width,
      cropped.height,
      0,
      0,
      cropped.width,
      cropped.height
    )

  return {
    blob: await toPng(cropped),
    name: fileName(
      view.location,
      Math.round(rect.width),
      Math.round(rect.height)
    ),
  }
}

async function captureElement(element: Element): Promise<Shot> {
  const doc = element.ownerDocument
  const view = doc.defaultView ?? window
  const rect = element.getBoundingClientRect()
  const canvas = await domToCanvas(element, {
    width: Math.ceil(rect.width),
    height: Math.ceil(rect.height),
    scale: window.devicePixelRatio,
    backgroundColor: backgroundOf(doc),
    filter: (node) => !isToolbeltUi(node),
  })
  return {
    blob: await toPng(canvas),
    name: fileName(
      view.location,
      Math.round(rect.width),
      Math.round(rect.height)
    ),
  }
}

const toPng = (canvas: HTMLCanvasElement) =>
  new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (result) =>
        result ? resolve(result) : reject(new Error("The canvas was empty")),
      "image/png"
    )
  )

function download({ blob, name }: Shot) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = name
  link.click()
  URL.revokeObjectURL(url)
}

type Status = "idle" | "busy" | "done" | "failed"

function useStatus() {
  const [status, setStatus] = React.useState<Status>("idle")
  React.useEffect(() => {
    if (status !== "done" && status !== "failed") return
    const timer = setTimeout(() => setStatus("idle"), RESULT_MS)
    return () => clearTimeout(timer)
  }, [status])
  return [status, setStatus] as const
}

function StatusIcon({
  status,
  idle,
}: {
  status: Status
  idle: React.ReactNode
}) {
  if (status === "busy")
    return (
      <IconPlaceholder
        lucide="LoaderCircleIcon"
        tabler="IconLoader2"
        hugeicons="Loading03Icon"
        phosphor="SpinnerGapIcon"
        remixicon="RiLoader4Line"
        className="animate-spin"
      />
    )
  if (status === "done")
    return (
      <IconPlaceholder
        lucide="CheckIcon"
        tabler="IconCheck"
        hugeicons="Tick02Icon"
        phosphor="CheckIcon"
        remixicon="RiCheckLine"
      />
    )
  if (status === "failed")
    return (
      <IconPlaceholder
        lucide="TriangleAlertIcon"
        tabler="IconAlertTriangle"
        hugeicons="Alert02Icon"
        phosphor="WarningIcon"
        remixicon="RiAlertLine"
      />
    )
  return idle
}

/**
 * Picks the area and copies or downloads it. Element is offered when
 * `onPickElement` is given, to pick one on the page; `element` is the one
 * picked, kept by whatever renders the panel, since picking closes it
 */
function ScreenshotPanel({
  element = null,
  onPickElement,
}: {
  element?: Element | null
  onPickElement?: () => void
}) {
  const { storageKey, settings } = useToolbelt()
  const [storedArea, setArea] = usePersistedState<ScreenshotArea>(
    `${storageKey}:screenshot-area`,
    "screen"
  )
  const areas = onPickElement
    ? AREAS
    : AREAS.filter((option) => option.value !== "element")
  const area =
    storedArea === "element" && !onPickElement ? "screen" : storedArea
  const ready = area !== "element" || (element?.isConnected ?? false)
  const shoot = () =>
    area === "element" ? captureElement(element!) : capture(area, settings)
  const [copyStatus, setCopyStatus] = useStatus()
  const [downloadStatus, setDownloadStatus] = useStatus()

  const fail = (error: unknown) =>
    console.error("toolbelt: screenshot failed", error)

  const copy = () => {
    setCopyStatus("busy")
    const shot = shoot()
    navigator.clipboard
      .write([
        new ClipboardItem({ "image/png": shot.then(({ blob }) => blob) }),
      ])
      .then(
        () => setCopyStatus("done"),
        (error: unknown) => {
          fail(error)
          setCopyStatus("failed")
        }
      )
  }

  const save = () => {
    setDownloadStatus("busy")
    shoot().then(
      (shot) => {
        download(shot)
        setDownloadStatus("done")
      },
      (error: unknown) => {
        fail(error)
        setDownloadStatus("failed")
      }
    )
  }

  return (
    <div className="flex flex-col gap-3 p-3">
      <ToggleGroup
        aria-label="Area"
        variant="outline"
        size="sm"
        spacing={0}
        className="w-full"
        value={[area]}
        onValueChange={([next]) => {
          const option = AREAS.find((a) => a.value === next)
          if (option) setArea(option.value)
        }}
      >
        {areas.map((option) => (
          <ToggleGroupItem
            key={option.value}
            value={option.value}
            className="h-7 flex-1 px-1.5 text-xs"
          >
            {option.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      {area === "element" && onPickElement && (
        <div className="flex min-h-8 items-center gap-2 rounded-md border py-1 pr-1 pl-2">
          {element ? (
            <>
              <span className="min-w-0 flex-1 truncate font-mono text-[0.625rem] text-foreground">
                {describeElement(element)}
              </span>
              <span className="shrink-0 font-mono text-[0.625rem] text-muted-foreground tabular-nums">
                {Math.round(element.getBoundingClientRect().width)} ×{" "}
                {Math.round(element.getBoundingClientRect().height)}
              </span>
            </>
          ) : (
            <span className="flex-1 text-xs text-muted-foreground">
              No element picked
            </span>
          )}
          <Button size="xs" variant="ghost" onClick={onPickElement}>
            <IconPlaceholder
              lucide="CrosshairIcon"
              tabler="IconCrosshair"
              hugeicons="CrosshairIcon"
              phosphor="CrosshairIcon"
              remixicon="RiCrosshair2Line"
              data-icon="inline-start"
            />
            {element ? "Pick again" : "Pick"}
          </Button>
        </div>
      )}
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="outline"
          className="flex-1"
          disabled={!ready || copyStatus === "busy"}
          onClick={copy}
        >
          <StatusIcon
            status={copyStatus}
            idle={
              <IconPlaceholder
                lucide="CopyIcon"
                tabler="IconCopy"
                hugeicons="Copy01Icon"
                phosphor="CopyIcon"
                remixicon="RiFileCopyLine"
              />
            }
          />
          {copyStatus === "failed" ? "Failed" : "Copy"}
        </Button>
        <Button
          size="sm"
          className="flex-1"
          disabled={!ready || downloadStatus === "busy"}
          onClick={save}
        >
          <StatusIcon
            status={downloadStatus}
            idle={
              <IconPlaceholder
                lucide="DownloadIcon"
                tabler="IconDownload"
                hugeicons="Download01Icon"
                phosphor="DownloadSimpleIcon"
                remixicon="RiDownloadLine"
              />
            }
          />
          {downloadStatus === "failed" ? "Failed" : "Download"}
        </Button>
      </div>
    </div>
  )
}

function watchFrame(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.body, { childList: true, subtree: true })
  return () => observer.disconnect()
}

const isFramed = () => findFrame() !== null

function useFramed() {
  return React.useSyncExternalStore(watchFrame, isFramed, () => false)
}

function ScreenshotInfo() {
  const framed = useFramed()
  return (
    <>
      <p>
        Screen is what&apos;s scrolled into view; full page is all of it;
        element is one you pick on the page.
      </p>
      {framed && (
        <p>The app is framed, so the frame&apos;s page is captured.</p>
      )}
    </>
  )
}

/**
 * The Screenshot tool for the toolbelt's bar: a popover by default, since a
 * capture is quick, or a window with `display="window"`
 */
function ScreenshotTool({
  id = "screenshot",
  label = "Screenshot",
  icon = (
    <IconPlaceholder
      lucide="CameraIcon"
      tabler="IconCamera"
      hugeicons="Camera01Icon"
      phosphor="CameraIcon"
      remixicon="RiCameraLine"
    />
  ),
  display = "popover",
}: {
  id?: string
  label?: string
  icon?: React.ReactNode
  display?: ToolDisplay
}) {
  const { open, close } = useToolbelt()
  const [picking, setPicking] = React.useState(false)
  const [element, setElement] = React.useState<Element | null>(null)
  const done = (picked: Element | null) => {
    if (picked) setElement(picked)
    setPicking(false)
    open(id)
  }
  return (
    <>
      <ToolbeltTool
        id={id}
        label={label}
        icon={icon}
        display={display}
        info={<ScreenshotInfo />}
        width={260}
        height={display === "window" ? 176 : undefined}
      >
        <ScreenshotPanel
          element={element}
          onPickElement={() => {
            setPicking(true)
            close(id)
          }}
        />
      </ToolbeltTool>
      {picking && (
        <ToolbeltPicker
          hint="Click to pick it, Esc to cancel"
          onPick={done}
          onCancel={() => done(null)}
        />
      )}
    </>
  )
}

export {
  ScreenshotTool,
  ScreenshotPanel,
  ScreenshotInfo,
  pinnedShift,
  applyPinnedShift,
  markPinned,
  type ScreenshotArea,
}
