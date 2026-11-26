# 0005. Windows persist, popovers pass, and tooltips are timed by the toolbelt

Status: Accepted

## Context

Tools open either in a window or in a popover off their button (`ToolDisplay`). Both float over an app the toolbelt doesn't control, in pages that scroll, resize and get reloaded constantly during development.

## Decision

- **Windows** stay open, and their position and size persist across reloads. During a drag the live position is held in state and saved only once the drag ends. A window raises itself on any press inside it in the capture phase, so content that stops propagation can't prevent this. Focusing a window that is already on top skips the write, since every click inside it focuses it.
- **Placement.** A window opens beside the control that opened it, or at the top centre. If it would cover the title of a window already open, it steps aside (`STEP_ASIDE`, `clearOfOpenWindows`). It moves along the bar first, a step at a time in either direction, then a row away. From a top or side bar it moves down the page, so the title above stays in sight. From a bottom bar, which windows sit flush against, it moves along the bar and up by a window's height when the row is full. It takes the nearest free spot that fits, or where it started if none does.
- **Clamping.** A window is always kept inside the page beside the bar (`clamp`), so a position saved on a larger screen can't leave it hanging off the edge. A window larger than the page keeps its top-left corner in view. Clamping uses the size as resized, not as opened.
- **Resize** uses the browser's own handle, which reports no start or end. A press in the corner (`RESIZE_HANDLE`) starts a resize. The release ends it, or the pointer moving with no button down if the release goes unreported.
- **Popovers** are passing: there is only one at a time, and they aren't kept across reloads. They use fixed positioning like the bar, because absolutely positioned ones scroll away with the page and bounce back a frame later. They're never taller than the room off the bar, and long content scrolls. They keep their side and get shorter rather than flip, so they never cover the bar. `ToolbeltPopoverContent` is built on Base UI's popover rather than shadcn's `PopoverContent` for this, and for `anchor`: a tool in the More menu opens off the More button. Initial focus goes to the popup itself rather than its first control, which may be an info icon whose card would open along with the popover. A popover closed by a press outside it doesn't reopen from that press's click, as when its readout is pressed: the root remembers the close until the press ends, at the click, or at the next pointerdown or keydown if no click comes, rather than for a fixed time.
- **Scroll areas** in windows and popovers are columns, so content that scrolls parts of itself (a tool with tabs) can take the height left and no more.
- **Tooltips.** All controls share one tooltip group: the first tooltip waits (`TOOLTIP_DELAY_MS`), then neighbours open at once while one is showing. The toolbelt times this itself, because Base UI's group opens a tooltip at once while a neighbour's is open. Scrolling closes tooltips, since it slides controls under a still pointer and moves open tooltips off their controls. Long scrolling lists, such as the token list, use a longer delay.
- **Settings popover.** It always reopens on the main list. Pages open in place of the list through a portal, with the list hidden rather than unmounted, since the pages are among its children. Focus moves into a page at its back button and returns to the row that opened it. Clicking a row that missed its controls operates the row's main control, the way a label does. Only rows that work this way are highlighted. A button can't contain another interactive element, so a page header's info icon sits beside the back button.
- **Shortcut.** Mod+. shows and hides the toolbelt. It's matched on the physical key, since "." moves on some layouts, and only without other modifiers, so shortcuts such as Mod+Shift+. stay with the page.

## Consequences

- Title-bar avoidance relies on estimated title sizes (`TITLE_HEIGHT`, `TITLE_WIDTH`).

## Where

`registry/toolbelt/toolbar/toolbelt.tsx` (`ToolbeltWindow`, `ToolbeltPopoverContent`, `ToolbeltPopover`, `DelayedTip`, `clearOfOpenWindows`, `clamp`, `isToggleShortcut`), `registry/toolbelt/toolbar/toolbelt-settings.tsx`.
