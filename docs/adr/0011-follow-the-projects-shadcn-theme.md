# 0011. The toolbelt follows the project's shadcn theme tokens

Status: Accepted

## Context

The toolbelt should look native in any shadcn project: any radius, colours, fonts, light or dark. The site's playground and demo exist to prove that.

## Decision

- Shapes derive from the theme's `--radius`, with shadcn's `0.625rem` as the fallback. Triggers are 1.2× the radius (12px by default, square at 0), drawn as a squircle where the browser supports `corner-shape`. The dock's corners are the triggers' radius plus its padding, so the buttons at its ends follow its curve. Radii are lengths, not percentages, so a wide readout's ends match a square button's.
- The playground sets its choices the way a project does: tokens as CSS variables on the root and under `.dark`, prefixed with `html` so they beat the site's own `globals.css`. Its component restyles target shadcn's `data-slot`s ahead of Tailwind's layers, so they beat the components' classes, as editing `components/ui` would. The toolbelt takes the tokens but not the restyles (ADR 0002). The choices are remembered in the browser, so the Viewport tool's framed page matches.
- The demo app defines indigo chart colours on the root, only while the demo app is on the page, so the Design tokens tool has colours to show and the rest of the site keeps its greys.
- Colours shadcn doesn't define (warning, success) fall back to fixed values unless the project defines them.
- The backdrop's dots are the border colour in dark mode, and the foreground at 18% in light mode, where the border all but vanishes against the muted fill.

## Where

`registry/toolbelt/toolbar/toolbelt.tsx` (`TOOLBELT_TRIGGER_SHAPE`, `DOCK_SHAPE`), `app/playground/`, `app/demo/demo.css`, `registry/toolbelt/tools/performance.tsx`.
