# 0009. Screenshots redraw the DOM with modern-screenshot

Status: Accepted

## Context

A screenshot tool can either read pixels off the screen (the Screen Capture API, which asks for permission and includes the toolbelt) or redraw the DOM into an image.

## Decision

- The Screenshot tool redraws the DOM with modern-screenshot. There's no permission prompt and the toolbelt can be left out (ADR 0002). The trade-off is that details such as scrollbars can differ from the screen.
- It captures what's on screen, the whole page, or an element picked on it. While the Viewport tool frames the app, it captures the framed page at the frame's size. Picking happens on the page with the panel closed. The tool holds on to the picked element, and the panel comes back once one is picked.
- The image is filled with the page's background, so it isn't transparent where the page is. A full-page capture leaves out the strip the body pads for the bar; the framed app reserves none. An element's rect is clamped to the page.
- Copying hands the capture's promise straight to the clipboard, because Safari only allows clipboard writes within the click, before the capture has finished.
- Files are named after the page, its size and the local time, so they sort well.
- "Screen" redraws the whole page unscrolled and crops it to the scroll position, so elements pinned to the viewport are moved back to where they sit on screen. Before the redraw, each one is marked with how far to move its clone, and modern-screenshot's `onCloneEachNode` moves the clone, since that hook doesn't hand over the original. A fixed element moves by the scroll; its insets are already frozen in pixels by the copied computed style. A sticky element moves only as far as it's stuck: its position now, less where it sits with the stickiness switched off by a temporary attribute and stylesheet rule, so its inline style is never touched. Its clone is made `relative` by that offset, keeping its place in the flow. Fixed elements inside a transformed ancestor (a non-null `offsetParent`) and sticky ones inside their own scroll container are left alone, since they scroll with what's around them. "Full page" shows fixed elements at the top of the page, as before.
- The info card checks for the Viewport tool's frame through a `MutationObserver`, so it stays right while the frame comes and goes.

## Consequences

- The marks are attributes on the live page for the length of a capture.

## Where

`registry/toolbelt/tools/screenshot.tsx`.
