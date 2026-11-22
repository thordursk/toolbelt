"use client"

import * as React from "react"
import { createPortal } from "react-dom"

import { cn } from "@/lib/utils"
import {
  TOOLBELT_FRAME_ATTRIBUTE,
  TOOLBELT_UI_ATTRIBUTE,
} from "@/registry/toolbelt/toolbar/toolbelt"

/**
 * Picking an element on the page, as the browser's inspector does, for tools
 * that act on one: the element under the pointer is outlined, with a card
 * beside it, and a click picks it. Works in the Viewport tool's framed page
 * too. The Design tokens tool inspects with it, and Screenshot captures an
 * element with it.
 */

/** The Viewport tool's framed page, which has a document of its own */
const framedPage = () =>
  document.querySelector<HTMLIFrameElement>(
    `iframe[${TOOLBELT_FRAME_ATTRIBUTE}]`
  )

/**
 * Whether a node can be picked: an element on the page, not the toolbelt's
 * own UI, nor the frame the Viewport tool shows the page in, whose page is
 * picked from instead. Duck-typed, since an element in the frame isn't an
 * instance of this window's `Element`
 */
const isPickable = (node: EventTarget | null): node is Element =>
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

/** Room kept between the card and the element or the page's edge */
const CARD_GAP = 8

/** The element's name and size, the card a picker shows by default */
function ElementLabel({
  element,
  hint,
}: {
  element: Element
  hint?: React.ReactNode
}) {
  // Its own size, not as the frame shows it
  const rect = element.getBoundingClientRect()
  return (
    <div className="flex max-w-72 flex-col gap-0.5 px-2 py-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <span className="truncate font-mono text-[0.625rem] text-foreground">
          {describeElement(element)}
        </span>
        <span className="shrink-0 font-mono text-[0.625rem] text-muted-foreground tabular-nums">
          {Math.round(rect.width)} × {Math.round(rect.height)}
        </span>
      </div>
      {hint && (
        <span className="text-[0.625rem] text-muted-foreground/70">{hint}</span>
      )}
    </div>
  )
}

type ToolbeltPickerProps = {
  /** A click on an element */
  onPick: (element: Element) => void
  /** Escape */
  onCancel: () => void
  /**
   * An element to stay on, rather than following the pointer, until another
   * is clicked; null follows the pointer
   */
  held?: Element | null
  /** The card beside the element: its name and size unless given */
  children?: (element: Element) => React.ReactNode
  /** A line under the default card's name and size */
  hint?: React.ReactNode
}

/**
 * While it's rendered, the page is for picking: the element under the
 * pointer, or `held`, is outlined with a card beside it; a click calls
 * `onPick` and Escape `onCancel`. Clicks on the page don't reach it, and the
 * pointer is a crosshair, on this page and in the Viewport tool's frame
 */
function ToolbeltPicker({
  onPick,
  onCancel,
  held = null,
  children,
  hint,
}: ToolbeltPickerProps) {
  const [hovered, setHovered] = React.useState<Element | null>(null)
  const target = held ?? hovered
  const heldRef = React.useRef(held)
  React.useEffect(() => {
    heldRef.current = held
  }, [held])
  const box = React.useRef<HTMLDivElement>(null)
  const card = React.useRef<HTMLDivElement>(null)
  const pick = React.useEffectEvent(onPick)
  const cancel = React.useEffectEvent(onCancel)

  React.useEffect(() => {
    const docs = [document, framedPage()?.contentDocument].filter(
      (doc): doc is Document => !!doc
    )
    const onMove = (e: PointerEvent) => {
      if (!heldRef.current && isPickable(e.target)) setHovered(e.target)
    }
    // The page's own handlers never hear a press while picking
    const onPress = (e: Event) => {
      if (!isPickable(e.target)) return
      e.preventDefault()
      e.stopPropagation()
      if (e.type === "click") pick(e.target)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") cancel()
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
        let top = rect.bottom + CARD_GAP
        if (top + height > innerHeight - CARD_GAP) {
          top = rect.top - CARD_GAP - height
        }
        if (top < CARD_GAP) {
          top = Math.min(
            innerHeight - height - CARD_GAP,
            Math.max(CARD_GAP, rect.top + CARD_GAP)
          )
        }
        const left = Math.min(
          Math.max(CARD_GAP, rect.left),
          innerWidth - width - CARD_GAP
        )
        details.style.translate = `${left}px ${top}px`
      }
      frame = requestAnimationFrame(place)
    }
    place()
    return () => cancelAnimationFrame(frame)
  }, [target])

  return createPortal(
    <div
      {...{ [TOOLBELT_UI_ATTRIBUTE]: "" }}
      data-slot="toolbelt-picker"
      className="pointer-events-none fixed inset-0 z-[2147483646]"
    >
      {target && (
        <>
          <div ref={box} className="fixed bg-ring/15 outline-1 outline-ring" />
          <div
            ref={card}
            className={cn(
              "fixed top-0 left-0 rounded-lg border bg-popover text-popover-foreground shadow-lg"
            )}
          >
            {children ? (
              children(target)
            ) : (
              <ElementLabel element={target} hint={hint} />
            )}
          </div>
        </>
      )}
    </div>,
    document.body
  )
}

export { ToolbeltPicker, describeElement, isPickable, pageRect }
