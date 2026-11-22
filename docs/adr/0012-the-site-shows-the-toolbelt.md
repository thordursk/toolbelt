# 0012. The site draws the toolbelt in close-up and runs it for real only in frames

Status: Accepted

## Context

The site sells and documents the toolbelt, and it's also where the toolbelt is developed. Visitors should see the toolbelt the way it looks in a project, without a live toolbar escaping its section of the landing page.

## Decision

- **Drawn, not run, on the landing page.** The close-up cards (`app/_landing/playground.tsx`, `bar-parts.tsx`) draw the toolbar's look, slightly larger, rather than mounting it, so it stays inside its cards. The two cards share one state, so they read as one bar: switching a readout off in one card removes it from the other. The drawing follows the real bar's rules, with fixed-length readouts so the dock doesn't shift (ADR 0004) and squircle shapes (ADR 0011).
- **Run for real in frames.** The "with toolbelt" comparison frames `/demo/compare`, the real toolbelt carrying four devtools as tools, so it can be clicked. The third-party devtools aren't installed, so their windows say what they would hold. The frame is out of the tab order, since the comparison is a picture to drag, and it never scrolls. In `Compare`, the `after` layer lies whole underneath and `before` is cut to the divider over it, so a live frame underneath is never re-cut.
- **`/demo`** is the public demo: the toolbelt over a made-up SaaS landing page, the kind of page it will run on. It's also where parts and tools are tried out during development. It opens framed at a desktop size, so the Viewport tool shows first. The viewport readout starts hidden to keep the bar short.
- **`/playground`** runs the toolbelt in the kinds of projects it's installed into: each shadcn icon library, several themes, radii and fonts, light and dark, and windows or popovers (ADR 0010, ADR 0011).
- **Next.js's dev indicator** sits top-right (`next.config.ts`), because its default bottom-left corner sits on the toolbelt.
- **App icons** for the built-in tools are small drawings on tiles, like a dock's icons. Their coordinates are drawn at the size they show, with no transform. Any id a drawing needs, like the mask that cuts the Viewport monitor clear of the phone, comes from `useId`, so any number can share a page; each drawing is a component, so each icon gets its own. A knockout is a mask, not a shape painted in the tile's colour, so it shows the tile's real gradient. The tile is HTML and clips the drawing, with a superellipse outline where `corner-shape` is supported, so shadows and rings follow it, which a mask would cut off.
- **Tool screenshots** are captured at 2× and shown at the tool's own size, never scaled. They load eagerly because they show as soon as the sheet opens. A screenshot that overflows its figure fades out on the side it overflows; the figure measures its own room (`OverflowFade`), so the fade follows the sheet's real width.
- **Values the landing page shares, it takes from one place.** The header's height is `--header-height`, which the header and the hero that reaches up behind it both use. The dot grid behind the hero and the tool figures is the `dot-grid` utility. It matches the toolbelt's own backdrop (`BACKDROP_CLASS`), but is written again, because the registry file ships into other projects and can't take the site's CSS, and the hero is a server component, which can't read values from the toolbelt's client module. The showcase of the hide shortcut imports the toolbelt's own matcher and notice time. The database logo's disks are placed from their height and gap, with the stack and its shadow centred on the tile.
- **Code snippets** use a tiny regex highlighter: enough colour to read, no grammar. Collapsible snippets are a `<details>` element, with no script.
- **The setup prompt** is kept short, because every word costs the agent tokens. Landing taglines are written for the page; the registry's descriptions are for installing.
- **Theme toggle.** Its icon follows the `dark` class, not the next-themes theme, so the server's render matches whatever the page loads in.
- **Copy buttons** share one `useCopy` hook, which reports a copy the clipboard refused as well as one that worked, so a click always gets an answer. The prompt button lays its label and "Copied" on top of each other, so it keeps the width of the longer one; "Couldn't copy" is laid over them without adding to the width. A live region announces the result to screen readers, which the hidden label doesn't.

## Where

`app/_landing/`, `app/demo/`, `app/playground/`, `next.config.ts`.
