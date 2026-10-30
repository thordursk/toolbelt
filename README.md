# toolbelt

A developer toolbar for your app, built from shadcn/ui components and handed out as a [shadcn registry](https://ui.shadcn.com/docs/registry). It runs along the bottom of the page and carries the tools you pick, and you can add your own.

It is modelled on `imas-helm-devtools` in hefring-platform: a thin bar along the bottom of the page with live readouts, and a button per tool that opens a draggable window. Unlike that one, it is not tied to one app. The toolbar is a set of composable parts, so you choose which tools it carries and add your own.

## Status

The `toolbelt` item (the bar and its parts), `toolbelt-settings` and the `viewport` tool are in place.

## Usage

```tsx
<Toolbelt>
  <ToolbeltBar>
    <ToolbeltReadouts>
      <ToolbeltReadout tool="theme" label="Theme">
        {theme}
      </ToolbeltReadout>
    </ToolbeltReadouts>
    <ToolbeltTools>
      <ToolbeltTool id="theme" label="Theme" icon={<SunMoonIcon />}>
        <ThemePanel />
      </ToolbeltTool>
      <ToolbeltSettings />
    </ToolbeltTools>
  </ToolbeltBar>
</Toolbelt>
```

| Part                                  | What it is                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Toolbelt`                            | Root. Keeps the settings, open tools, window positions and the hidden state in localStorage under `storageKey`, pads the body so the bar never covers the page, and hides and shows on ⌘. (Ctrl+.). `defaultSettings` sets the settings until they're changed                                                                                                                                                                                                                                                                       |
| `ToolbeltBar`                         | The bar along the bottom of the page                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `ToolbeltReadouts`, `ToolbeltReadout` | Live values at the start of the bar. A readout with `tool` opens that tool                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `ToolbeltTools`, `ToolbeltTool`       | Tool buttons at the end of the bar. A tool is a button plus its content, shown in a draggable, resizable window (the default) or, with `display="popover"`, in a popover off the button that closes on a click away. Every tool, built-in or yours, is a `ToolbeltTool`, so every tool can be either Tools that don't fit go in a More (⋯) menu after the last one that does, so the other controls, such as Settings, stay in reach; a tool opened from the menu opens off the More button. The readouts keep up to 40% of the bar |
| `ToolbeltAction`, `ToolbeltHide`      | Icon buttons for one-off actions, and a hide button for bars that want one outside the settings                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `ToolbeltSeparator`                   | A divider across the bar                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `ToolbeltWindow`, `ToolbeltPopover`   | The window and the popover themselves, for tools that open one some other way                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `useToolbelt()`                       | Open, close, toggle and focus tools by id from anywhere inside                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |

## Settings

`toolbelt-settings` adds `<ToolbeltSettings />`: a cog in the bar that opens the settings in a popover rather than a window. They're kept per browser.

| Setting   | What it does                                                                                                                                                                                                                                 |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Position  | The edge the bar runs along: bottom, top, left or right. Windows open beside the bar, tooltips and popovers open away from it, and tools lay out in the space beside it. Along the side, readouts run down the bar and tools show icons only |
| Labels    | Labels beside the tools' icons: only when every tool fits with its label (Auto), always, or never                                                                                                                                            |
| Readouts  | Show the readouts                                                                                                                                                                                                                            |
| Make room | Pad the page's body by the bar's size, or let the bar lie over the page                                                                                                                                                                      |
| Tools     | A page of its own: a switch per tool to show or hide it in the bar, and drag (or arrow keys on its grip) to reorder. Tools come first in `ToolbeltTools`, in this order; other controls follow                                               |

Each setting is one compact row, with any explanation behind an info icon (`ToolbeltInfo`, which tool windows can use too). Below them are Reset windows (closes every window and forgets where they were dragged), Reset settings, and Hide dev tools. With children, `ToolbeltSettings` shows those instead of the defaults, so you can pick from `ToolbeltSettingsPosition`, `ToolbeltSettingsToolLabels`, `ToolbeltSettingsReadouts`, `ToolbeltSettingsReserveSpace`, `ToolbeltSettingsTools` and `ToolbeltSettingsReset`, and add your own as `ToolbeltSettingsRow`s, or as `ToolbeltSettingsPage`s: a row that opens a page of its own in the popover, with a back button.

## Tools

| Item            | What it does                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `performance`   | `<PerformanceTool />` shows how the page is running, live: frame rate, blocking time, JS heap (Chromium) and DOM size; React commits per second and the slowest, read from React's DevTools hook so the app needs no code; Web Vitals (LCP, INP, CLS); and the slowest interactions, commits and long tasks. Values that need attention get an amber or red dot (`--warning` and `--success` if your theme has them). `<PerformanceReadout />` puts frame rate, commits and heap in the bar. Monitoring runs only while something shows it                                                                                                                                                                      |
| `viewport`      | `<ViewportTool />` shows the app at a device's size, centred beside the bar and scaled to fit, with grips to drag it to any size. The app runs in a same-origin iframe of the current page, so media queries (and every responsive class) follow the frame's width, not the window's. `<ViewportReadout />` shows the size and breakpoint in the bar. `display="popover"` puts its controls in a popover instead of a window. Pass `devices` and `breakpoints` to match your project. Pages sent with `X-Frame-Options: DENY` can't be framed                                                                                                                                                                   |
| `screenshot`    | `<ScreenshotTool />` copies or downloads a PNG of the screen or the full page, leaving out the toolbelt (everything marked `data-toolbelt-ui`). While Viewport frames the app, it captures the framed page at the frame's size. A popover by default. Uses `modern-screenshot`, which redraws the page, so fixed and sticky elements show where they sit at the top of the page                                                                                                                                                                                                                                                                                                                                 |
| `design-tokens` | `<DesignTokensTool />` shows the theme's colour tokens as the current mode resolves them, read from the `:root`, `.light` and `.dark` rules in the page's stylesheets, so tokens you add appear by themselves. Clicking a token copies it as the token, `var()`, OKLCH, Hex, RGB or HSL, picked in Copy as, and the row confirms it. A token with a `-foreground` partner shows it on top, with their contrast ratio (red under 4.5:1). Radius and Type render the Tailwind scales and measure them. A light and dark switch sets the `dark` class, in the Viewport frame too; with next-themes, pass `mode={resolvedTheme}` and `onModeChange={setTheme}`. `<DesignTokensReadout />` shows the mode in the bar |

Tools depend on the `toolbelt` item through the `@toolbelt` namespace, so a project installing them needs it in `components.json`:

```json
{
  "registries": {
    "@toolbelt": "http://localhost:3000/r/{name}.json"
  }
}
```

`/dev` renders the toolbelt with the built tools over a made-up SaaS landing page.

## Layout

```
registry.json             Registry manifest: every item toolbelt publishes
registry/toolbelt/
  toolbar/                The toolbar's composable parts: bar, readouts, tool buttons, windows
  tools/                  Built-in tools: performance, network, viewport, design system, ...
  hooks/                  Hooks shared by the toolbar and tools
  lib/                    Non-React helpers
app/                      The site: registry index, docs and live demos
```

`pnpm registry:build` runs `shadcn build`, which writes each item to `public/r/<name>.json` (git-ignored). `pnpm build` builds the registry, then the site.

## Development

```bash
pnpm dev                  # site at http://localhost:3000, toolbelt at /dev
pnpm registry:build       # build registry items into public/r
pnpm typecheck
pnpm lint
```

While the dev server runs, an item installs into another project with:

```bash
pnpm dlx shadcn@latest add http://localhost:3000/r/<name>.json
```

## Stack

Next.js 16 (App Router), Tailwind CSS 4 and shadcn/ui on Base UI (`base-nova`, preset `b0`), with lucide icons.
