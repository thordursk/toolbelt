# 0002. The toolbelt's UI stays out of the host page

Status: Accepted

## Context

The toolbelt renders inside the app it measures: in the same React tree and the same document, with the same theme. Tools that look at the page (Screenshot, Performance, Design tokens' Inspect, the element picker) would otherwise see the toolbelt as part of the app. The toolbelt is also built from shadcn parts that the host project may have restyled or animated.

## Decision

- Everything the toolbelt draws carries `data-toolbelt-ui` (`TOOLBELT_UI_ATTRIBUTE`): the bar, windows, popovers, tooltips and notices. That includes portalled pieces that render outside a window, such as a `SelectContent`, which are marked by hand. `isToolbeltUi` is the one check tools use to leave it out. Screenshots don't include it. Performance doesn't count its events or DOM nodes. The picker can't pick it. Site UI that should behave the same way, such as the demo's "back to site" button, renders inside the toolbelt to get this for free.
- The toolbelt's UI has no motion: no transitions and no animated popups in or out (`NO_MOTION_CSS`), so every control answers at once. Animations that show work in progress, such as a spinner, stay. The rule is scoped by the UI attribute, so the host's own shadcn parts keep their animations. The style is hoisted into the head once (`<style href precedence>`), however many toolbelts render.
- The toolbelt takes the project's theme tokens but not its component restyles. It ships its own primitives (`registry/toolbelt/primitives/`) instead of using the project's `components/ui`. The playground shows this: restyled themes are scoped with `@scope (:root) to ([data-toolbelt-ui])`, so a restyle reaches the app's components the way editing `components/ui` would, and the toolbelt is left alone.
- Pressing the element picker never reaches the page. Pointer and click events are stopped in the capture phase while picking.

## Consequences

- Any new portalled piece of toolbelt UI must be marked with the attribute, or tools will start measuring and capturing it.
- `countDomNodes` in `perf-monitor.ts` spells the attribute out as a string rather than importing the constant.

## Where

`registry/toolbelt/toolbar/toolbelt.tsx` (`TOOLBELT_UI_ATTRIBUTE`, `isToolbeltUi`, `NO_MOTION_CSS`), `toolbelt-picker.tsx`, the tools in `registry/toolbelt/tools/`, `app/playground/themes.ts`, `app/demo/demo-toolbelt.tsx` (`BackToSite`).
