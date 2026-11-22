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

## Consequences

- "Screen" redraws the page unscrolled and crops it, so fixed and sticky elements appear where they sit at the top of the page. See the `tech debt` issue on Screenshot.

## Where

`registry/toolbelt/tools/screenshot.tsx`.
