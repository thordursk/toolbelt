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

- **One source for the geometry.** The layout maths and the classes share their sizes. They're px constants in `GEOMETRY`: the dock's thickness and its inset from the page's edge, the strip windows keep clear of (the dock plus one inset, `TOOLBELT_BAR_SIZE`), what Make room pads the page by (the dock plus an inset on both sides, `TOOLBELT_RESERVED_SIZE`), a tool button's length, the dock's gap, a separator's thickness and a window's title bar height. The root hoists one style that sets each as a custom property (`--toolbelt-dock` and so on) on `[data-toolbelt-ui]`, and the classes size themselves by them (`h-(--toolbelt-dock)`, `bottom-(--toolbelt-inset)`). The rule sits on the UI attribute, not on `:root`, so the host page gets no new variables and every piece of toolbelt UI sees them, the windows portalled into the window layer included. A test renders the root and checks the properties against the constants and that classes name no undefined geometry.
- **The settings' header** sits in the same padding boxes as the rows (`LIST_INSET`, then `ROW`), so its title lines up with their labels.

## Consequences

- Change a size in `GEOMETRY`, not in a class. A class that hard-codes one of these sizes drifts from the layout maths again.
- The geometry custom properties only exist inside `[data-toolbelt-ui]`. A custom part that renders a `ToolbeltToolButton` or `ToolbeltWindow` outside the bar and the window layer must carry the attribute.
- `TITLE_WIDTH`, how much of a window's title bar is kept in sight when another opens near it, is an estimate of a grip, icon and short name. Nothing renders at that width, so it can't drift, but it isn't measured.

## Where

`registry/toolbelt/toolbar/toolbelt.tsx` (`GEOMETRY`, `GEOMETRY_CSS`, `BAR_POSITION`, `barLength`, `ToolbeltReadouts`, `ToolbeltTools`, `layoutTools`, `useSteadyLength`, `ToolbeltTool`, `RESERVED_STRIP`, `LAYER_INSET`), `toolbelt.test.tsx`, `toolbelt-settings.tsx` (`LIST_INSET`, `ROW`), the readouts in `registry/toolbelt/tools/`.
