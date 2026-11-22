# 0008. Design tokens are read from the rendered page, not from config

Status: Accepted

## Context

The Design tokens tool has to show a project's theme without knowing how it's configured. A token added in `globals.css` should show up without touching the tool.

## Decision

- **Colours** are discovered from the page's stylesheets, as custom properties on the theme's root rules. Tailwind's own variables (which `@layer theme` also declares on `:root`) are the palette, not the project's tokens, so they're skipped. Cross-origin sheets aren't the project's either, and they can't be read. Values are read as the current mode resolves them, on this page or the framed page (ADR 0003).
- **Radius, text size and fonts** are measured from rendered elements carrying the Tailwind classes, because a Tailwind theme inlines the values and doesn't need to declare the variables. The classes are written out as literal strings so the project's Tailwind generates them.
- **Colour maths.** Colours are shown in OKLCH, since a name says nothing about the colour. OKLCH comes from relative colour syntax where the browser supports it, which is exact and works outside sRGB. Otherwise the colour is painted and converted from 8-bit sRGB, since painting a translucent colour loses most of its channels. Below a chroma of 0.0005 the hue means nothing, so it's written as 0. Contrast uses WCAG 2 luminance.
- **Font weights.** The tool checks whether the page's fonts include a weight, so a synthesized weight can be flagged. It reports null for families with no `@font-face`, such as system fonts, where the page can't tell.
- **Inspect** picks an element and names the tokens it uses. A utility class on the element (`bg-primary/80` → `--primary`) decides between tokens that share a colour. Otherwise the token is one whose colour matches, at the token's alpha or less. Inspecting keeps going after the window closes.
- **Re-reading on change.** Measurements are taken on mount, so panels are keyed on the mode (and the font family) to remount and read again.
- **Mode** comes from props when a theme library owns it (next-themes' `resolvedTheme` and `setTheme`). Otherwise the tool reads and sets the `dark` class on `<html>`.

## Where

`registry/toolbelt/tools/design-tokens.tsx`.
