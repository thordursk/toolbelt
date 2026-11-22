# 0004. The dock is only as long as its content, and never shifts

Status: Accepted

## Context

The bar floats along one edge of someone else's app. It should take as little room as it can, and it shouldn't jitter as live values tick or as tools register in whatever order the app renders them.

## Decision

- **Fit to content.** The dock is centred on its edge by auto margins between insets, and is as long as its content up to those insets. The cap is set explicitly, because a fitted width never goes below the readouts' unwrapped text, and they only shrink below it. The dock's own length therefore says nothing about the room it has. Layout reads the room from the page (`barLength`: the page between the insets, less padding and border) and listens to window resizes, since the page's size can change when the dock's doesn't.
- **Overflow.** Readouts keep their length up to a share of the bar. The other controls in the tools group keep theirs, and tools share what's left in the bar's order (`layoutTools`). Readouts that don't fit go into a `+N` hover card. Tools that don't fit go into the More menu. Each item's length is remembered while it's hidden, so it can come back. The bar puts its own separators between readouts, wherever they move to. Separators in the tools group span the whole bar so they match the readouts' separators.
- **No shift.** An element never gets shorter along the bar (`useSteadyLength`): the longest it has been becomes its minimum, so a value that changes length grows once instead of shifting the dock on every tick. This resets when the bar turns. Readouts reserve their worst-case width in `ch` (for example, Viewport keeps room for four digits a side), and status dots are there before the first reading.
- **Order from settings alone.** Tools go first in the tools group: those the settings order, in that order, then the rest as rendered. Then come the More button and then other controls. The order is computed from the settings only, so the bar never shifts while tools register. A hidden tool stays registered, so the settings can show it again. A readout's visibility is independent of its tool's: a readout whose tool is hidden is shown as a plain value.
- **Reserved space.** With "Make room" on, the page is padded by the dock plus its gap on both sides, and the padding is applied in a layout effect so the page never lays out under the bar first. The reserved strip is drawn as the toolbelt's backdrop, not the page's bare edge. A full-page screenshot leaves the strip out.
- **Dragging the dock** to another edge only reacts to presses in the dock itself. Windows and popovers are portalled out, but React still bubbles their events to it, and taking the pointer for those would steal a window's drag from its title bar.

## Consequences

- The geometry is restated by hand in Tailwind classes (`h-11`, `bottom-3`, `h-17`, `size-8`, `min-w-8`). See the `tech debt` issue on deriving it from one source.

## Where

`registry/toolbelt/toolbar/toolbelt.tsx` (`BAR_POSITION`, `barLength`, `ToolbeltReadouts`, `ToolbeltTools`, `layoutTools`, `useSteadyLength`, `ToolbeltTool`, `RESERVED_STRIP`), the readouts in `registry/toolbelt/tools/`.
