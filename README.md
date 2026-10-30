# toolbelt

A developer toolbar for your app, built from shadcn/ui components and handed out as a [shadcn registry](https://ui.shadcn.com/docs/registry). It runs along the bottom of the page and carries the tools you pick, and you can add your own.

It is modelled on `imas-helm-devtools` in hefring-platform: a thin bar along the bottom of the page with live readouts, and a button per tool that opens a draggable window. Unlike that one, it is not tied to one app. The toolbar is a set of composable parts, so you choose which tools it carries and add your own.

## Status

The `toolbelt` item (the bar and its parts) and the `viewport` tool are in place.

## Usage

```tsx
<Toolbelt>
  <ToolbeltBar>
    <ToolbeltReadouts>
      <ToolbeltLabel>My app</ToolbeltLabel>
      <ToolbeltSeparator />
      <ToolbeltReadout tool="theme" label="Theme">
        {theme}
      </ToolbeltReadout>
    </ToolbeltReadouts>
    <ToolbeltTools>
      <ToolbeltTool id="theme" label="Theme" icon={<SunMoonIcon />}>
        <ThemePanel />
      </ToolbeltTool>
      <ToolbeltHide />
    </ToolbeltTools>
  </ToolbeltBar>
</Toolbelt>
```

| Part                                  | What it is                                                                                                                                                                        |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Toolbelt`                            | Root. Keeps open tools, window positions and the hidden state in localStorage under `storageKey`, pads the body so the bar never covers the page, and hides on ⌘⇧. (Ctrl+Shift+.) |
| `ToolbeltBar`                         | The bar along the bottom of the page                                                                                                                                              |
| `ToolbeltReadouts`, `ToolbeltReadout` | Live values at the start of the bar. A readout with `tool` opens that tool                                                                                                        |
| `ToolbeltTools`, `ToolbeltTool`       | Tool buttons at the end of the bar. A tool is a button plus a draggable, resizable window holding its children. Every tool, built-in or yours, is a `ToolbeltTool`                |
| `ToolbeltAction`, `ToolbeltHide`      | Icon buttons for one-off actions, and the hide button                                                                                                                             |
| `ToolbeltLabel`, `ToolbeltSeparator`  | The name at the start of the bar, and a divider                                                                                                                                   |
| `ToolbeltWindow`                      | The window itself, for tools that open one some other way                                                                                                                         |
| `useToolbelt()`                       | Open, close, toggle and focus tools by id from anywhere inside                                                                                                                    |

## Tools

| Item       | What it does                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `viewport` | `<ViewportTool />` shows the app at a device's size, centred above the bar and scaled to fit, with grips to drag it to any size. The app runs in a same-origin iframe of the current page, so media queries (and every responsive class) follow the frame's width, not the window's. `<ViewportReadout />` shows the size and breakpoint in the bar. Pass `devices` and `breakpoints` to match your project. Pages sent with `X-Frame-Options: DENY` can't be framed |

Tools depend on the `toolbelt` item through the `@toolbelt` namespace, so a project installing them needs it in `components.json`:

```json
{
  "registries": {
    "@toolbelt": "http://localhost:3000/r/{name}.json"
  }
}
```

`/dev` renders the toolbelt with the built tools and stand-ins, and lists what to check.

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
