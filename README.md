# toolbelt

A developer toolbar you own. Install it with shadcn, compose the bar, and build the tools only your app needs: feature flags, a user or role switcher, mock data, the API you're pointed at. The toolbelt gives every tool a button, a window or popover, a place in the settings and a readout in the bar, so a tool is just its content.

It's built like shadcn/ui components, from its own, and handed out as a [shadcn registry](https://ui.shadcn.com/docs/registry), so its code lands in your project, where you, or your agent, can read it and change it. A few built-in tools cover the generic jobs: viewport sizes, design tokens, performance and screenshots.

## Install

The quickest way is to let your coding agent do it: copy the setup prompt from the site (the hero, or `/docs`) and paste it in. It installs the bar and the built-in tools, moves the devtools the project already renders into the bar, and suggests tools for your app. The prompt lives in [`app/_landing/setup-prompt.ts`](app/_landing/setup-prompt.ts).

By hand, add the registry to `components.json`:

```json
{
  "registries": {
    "@toolbelt": "http://localhost:3000/r/{name}.json"
  }
}
```

Then add the toolbar and the settings, and any built-in tools you want:

```bash
pnpm dlx shadcn@latest add @toolbelt/toolbelt @toolbelt/toolbelt-settings @toolbelt/viewport
```

The toolbelt takes your app's theme. To keep it in shadcn's default theme instead, light and dark, whatever your app looks like, add `@toolbelt/toolbelt-theme` too:

```bash
pnpm dlx shadcn@latest add @toolbelt/toolbelt-theme
```

It adds shadcn's tokens to your CSS, set on the toolbelt's UI only (`[data-toolbelt-ui]`), so your app's styles are untouched. Remove that block to go back to your theme, or change it to give the toolbelt a look of its own.

Everything lands in a folder of its own, `toolbelt/` in your components folder (`components/toolbelt/` or `src/components/toolbelt/`, as your `components` alias says): the bar and its settings, `tools/`, the components they're built from in `ui/`, and the hooks and helpers they use in `hooks/` and `lib/`. Your own tools belong in `tools/` too.

The toolbelt brings its own components, in `toolbelt/ui/`: shadcn's, on [Base UI](https://base-ui.com), styled with your theme's tokens. It doesn't add to or change your `components/ui`, so it works the same whether your components are built on Base UI, Radix or React Aria, and looks like your app because it uses your tokens.

Render it in development only, in your root layout:

```tsx
<body>
  {children}
  {process.env.NODE_ENV === "development" && <DevToolbelt />}
</body>
```

## Your icons and your theme

The toolbelt is drawn in your project's own icons and theme, and the code you get is plain code you can change.

**Icons.** The registry writes every icon as an `<IconPlaceholder>` with a name for each icon library shadcn offers:

```tsx
<IconPlaceholder
  lucide="XIcon"
  tabler="IconX"
  hugeicons="Cancel01Icon"
  phosphor="XIcon"
  remixicon="RiCloseLine"
/>
```

When you add an item, the shadcn CLI swaps each for the library your `components.json` names in `iconLibrary` (Lucide, Tabler, HugeIcons, Phosphor or Remix Icon), as it does for shadcn's own components: what lands in your project is `import { IconX } from "@tabler/icons-react"` and `<IconX />`. No placeholder or extra package is left behind. With another icon library, swap those imports for yours; every icon is an ordinary import.

**Theme.** Unless you add `@toolbelt/toolbelt-theme` (see [Install](#install)), every colour, corner and font is one of your design tokens: `background`, `popover`, `muted`, `border`, `ring`, `primary` and the rest; corners from `--radius`, the dock's included; type in `font-sans` and `font-mono`. Change your theme and the bar, its windows and the built-in tools follow. The Performance tool's good and warning dots read `--success` and `--warning` if your theme has them, with a green and an amber otherwise, since shadcn themes don't.

[`/playground`](app/playground), in development only, shows it: the toolbelt in each icon library, a few themes, radii and fonts, light and dark, with tools in windows or popovers. Its restyled themes (Brutal, Bubblegum, Terminal) also rework the app's shadcn components, as a project with a look of its own edits its `components/ui`. The toolbelt has its own components, so it takes their tokens and none of the restyle.

## Build your own tool

A tool is a `ToolbeltTool`: an id, a label, an icon, and your content.

```tsx
<ToolbeltTool id="flags" label="Flags" icon={<FlagIcon />}>
  <FeatureFlagsPanel />
</ToolbeltTool>
```

That's a whole tool. The toolbelt draws its button and its window or popover; what's inside is yours, built from your own components or anything else. It gets a button in the bar with a tooltip, and its content opens in a window you can drag and resize, which remembers where it was across reloads. A window opens beside its button, stepping aside rather than covering the title of one already open. It can be shown, hidden and reordered in the settings, it moves into the More (⋯) menu when the bar runs out of room, and it opens away from whichever edge the bar is on.

Here's a fuller one: the app's feature flags, overridden from the toolbelt. It's on the demo page at `/demo`, in [`app/demo/feature-flags.tsx`](app/demo/feature-flags.tsx).

```tsx
"use client"

import { FlagIcon } from "lucide-react"

import { Switch } from "@/components/ui/switch"
import { ToolbeltTool } from "@/components/toolbelt/toolbelt"
import { usePersistedState } from "@/components/toolbelt/hooks/use-persisted-state"

const FLAGS = [
  { id: "announcement", label: "Announcement bar", default: false },
  { id: "annual-pricing", label: "Annual pricing", default: false },
] as const

type FlagId = (typeof FLAGS)[number]["id"]

// Kept in localStorage, and shared by every component that reads the key
const useOverrides = () =>
  usePersistedState<Partial<Record<FlagId, boolean>>>("acme:flags", {})

// What the app reads
export function useFlag(id: FlagId) {
  const [overrides] = useOverrides()
  return overrides[id] ?? FLAGS.find((flag) => flag.id === id)!.default
}

function FeatureFlagsPanel() {
  const [overrides, setOverrides] = useOverrides()
  return (
    <div className="flex flex-col gap-2 p-3">
      {FLAGS.map((flag) => (
        <label key={flag.id} className="flex items-center justify-between">
          {flag.label}
          <Switch
            size="sm"
            checked={overrides[flag.id] ?? flag.default}
            onCheckedChange={(on) =>
              setOverrides((previous) => ({ ...previous, [flag.id]: on }))
            }
          />
        </label>
      ))}
    </div>
  )
}

export function FeatureFlagsTool() {
  const [overrides] = useOverrides()
  const changed = FLAGS.some(
    (flag) => (overrides[flag.id] ?? flag.default) !== flag.default
  )
  return (
    <ToolbeltTool
      id="flags"
      label="Flags"
      icon={<FlagIcon />}
      // A popover off its button rather than a window
      display="popover"
      width={280}
      // A dot on its button while it's changing the page
      active={changed}
    >
      <FeatureFlagsPanel />
    </ToolbeltTool>
  )
}

// For a readout in the bar: how many flags are on
export function FeatureFlagsReadout() {
  const [overrides] = useOverrides()
  const on = FLAGS.filter((flag) => overrides[flag.id] ?? flag.default)
  return <>{on.length} flags on</>
}
```

Then put it in the bar, with a readout that opens it:

```tsx
<Toolbelt>
  <ToolbeltBar>
    <ToolbeltReadouts>
      <ToolbeltReadout tool="flags" label="Feature flags">
        <FeatureFlagsReadout />
      </ToolbeltReadout>
    </ToolbeltReadouts>
    <ToolbeltTools>
      <ViewportTool />
      <FeatureFlagsTool />
      <ToolbeltSeparator />
      <ToolbeltSettings />
    </ToolbeltTools>
  </ToolbeltBar>
</Toolbelt>
```

### What a tool can use

| Prop or part                            | What it's for                                                                                                                                                                                                                                                      |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `display`                               | `"window"` (the default): draggable, resizable, stays open, reopens after a reload. `"popover"`: off the button, closes on a click away; for quick things                                                                                                          |
| `width`, `height`                       | The size in px. A window opens at it; a popover is that wide and at most that tall, and scrolls past it                                                                                                                                                            |
| `placement`                             | Where a window opens: beside its button (`"trigger"`) or at the top of the page (`"top-center"`)                                                                                                                                                                   |
| `header`                                | `false` drops a popover's title row, for content that says what it is                                                                                                                                                                                              |
| `active`                                | A dot on the button while the tool is changing the page, such as an overridden flag or a forced viewport                                                                                                                                                           |
| `info`                                  | An explanation behind an info icon beside the tool's title, in its popover or window, such as what its options do                                                                                                                                                  |
| `ToolbeltReadout`                       | A live value at the start of the bar. With `tool`, clicking it opens that tool. Readouts that don't fit go in a +N hover card                                                                                                                                      |
| `usePersistedState(key, fallback)`      | State kept in localStorage and shared by every component reading the key, across tabs too. Safe to render on the server: it hydrates with `fallback`                                                                                                               |
| `useToolbelt()`                         | The toolbelt from inside: `open`, `close` and `toggle` tools by id, `isOpen`, and the settings, such as the bar's `position`                                                                                                                                       |
| `useToolbeltSpace()`                    | The page's size beside the bar, for tools that lay something out over the page                                                                                                                                                                                     |
| `ToolbeltInfo`, `ToolbeltTip`           | An info icon whose explanation shows on hover, so panels can stay compact; and a tooltip in the bar's tooltip group                                                                                                                                                |
| `ToolbeltAction`                        | An icon button in the bar for a one-off action, with no window or popover                                                                                                                                                                                          |
| `ToolbeltPicker`                        | Lets the user pick an element on the page, or in the Viewport frame, as the browser's inspector does: the one under the pointer is outlined with a card beside it, a click calls `onPick` and Escape `onCancel`. Screenshot and the Design tokens inspector use it |
| `TOOLBELT_UI_ATTRIBUTE`, `isToolbeltUi` | Marks UI as the toolbelt's (`data-toolbelt-ui`), and tells if a node is. Everything the toolbelt renders has it, so tools that read the page, such as Screenshot and Performance, leave it out; put it on anything your tool draws over the page                   |

A panel's content is whatever you render: your app's own components, or the toolbelt's in `toolbelt/ui/` with `text-xs`, for one that looks like the built-in tools.

## Built-in tools

| Item            | What it does                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `viewport`      | `<ViewportTool />` shows the app at a device's size, centred beside the bar and scaled to fit, with grips to drag it to any size. The app runs in a same-origin iframe of the current page, so media queries (and every responsive class) follow the frame's width, not the window's. `<ViewportReadout />` shows the app's size in the bar, with a dot while it's framed. `display="popover"` puts its controls in a popover instead of a window. Pass `devices` and `breakpoints` to match your project. The framed page hides Next.js's dev tools button, since the page around it shows one; its error overlay still shows. Pages sent with `X-Frame-Options: DENY` can't be framed                                                                                                                                                                                                                                                                                                                                                                                         |
| `design-tokens` | `<DesignTokensTool />` shows the theme's colour tokens as the current mode resolves them, read from the `:root`, `.light` and `.dark` rules in the page's stylesheets, so tokens you add appear by themselves. Clicking a token copies it as the token, `var()`, OKLCH, Hex, RGB or HSL, picked in Copy as, and the row confirms it. A token with a `-foreground` partner shows it on top, with their contrast ratio (red under 4.5:1). Radius and Type render the Tailwind scales and measure them. Inspect outlines the element under the pointer, in the Viewport frame too, with a card of its background, text, border, radius and font: the token behind each (`primary / 80%` for `bg-primary/80`), its value and a preview, and the text's contrast; click to keep one, Esc to stop. It keeps going with the window closed, with a dot on the tool's button. A light and dark switch sets the `dark` class, in the Viewport frame too; with next-themes, pass `mode={resolvedTheme}` and `onModeChange={setTheme}`. `<DesignTokensReadout />` shows the mode in the bar |
| `performance`   | `<PerformanceTool />` shows how the page is running, live: the frame rate and a chart of its last minute, then blocking time, React commits per second (read from React's DevTools hook, so the app needs no code), Web Vitals (INP, LCP, CLS), the JS heap (Chromium) and DOM size; and the slowest interactions, React commits and long tasks. Values that need attention get an amber or red dot (`--warning` and `--success` if your theme has them). `<PerformanceReadout />` puts the frame rate in the bar, with a dot for how the page is running. Monitoring runs only while something shows it                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `screenshot`    | `<ScreenshotTool />` copies or downloads a PNG of the screen, the full page, or an element you pick on it (hover to outline one, click to pick, Esc to cancel), leaving out the toolbelt (everything marked `data-toolbelt-ui`). While Viewport frames the app, it captures the framed page at the frame's size. A popover by default. Uses `modern-screenshot`, which redraws the page, so fixed and sticky elements show where they sit at the top of the page                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |

Built-in tools are `ToolbeltTool`s like yours: read one to see how a bigger tool is put together.

## Settings

`toolbelt-settings` adds `<ToolbeltSettings />`: a cog in the bar that opens the settings in a popover. They're kept per browser.

| Setting   | What it does                                                                                                                                                                                                                 |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Position  | The edge the dock floats at: bottom, top, left or right. Windows open beside the dock, tooltips and popovers open away from it, and tools lay out in the space beside it. Along the side, readouts run down the dock         |
| Make room | Off by default, so the dock floats over the page. On, it pads the page's body by the dock and its gap, and fills that strip with the toolbelt's grey dot grid, as behind the Viewport tool's frame                           |
| Tools     | A page of its own: a switch per tool to show or hide it in the bar, and drag (or arrow keys on its grip) to reorder. Your tools are listed with the built-in ones                                                            |
| Readouts  | A page like Tools for the readouts: a switch each to show or hide it, and drag (or arrow keys on its grip) to reorder. Readouts and tools show and hide on their own: a readout whose tool is hidden stays, as a plain value |

Each setting is one compact row, with any explanation behind an info icon. Below them are Reset windows (closes every window and forgets where they were dragged), Reset settings, and Hide dev tools. With children, `ToolbeltSettings` shows those instead of the defaults, so you can pick from `ToolbeltSettingsPosition`, `ToolbeltSettingsReserveSpace`, `ToolbeltSettingsTools`, `ToolbeltSettingsReadouts` and `ToolbeltSettingsReset`, and add your own as `ToolbeltSettingsRow`s, or as `ToolbeltSettingsPage`s: a row that opens a page of its own in the popover, with a back button.

## Parts

| Part                                  | What it is                                                                                                                                                                                                                                                                                  |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Toolbelt`                            | Root. Keeps the settings, open tools, window positions and the hidden state in localStorage under `storageKey`, pads the body with Make room on so the dock never covers the page, and hides and shows on ⌘. (Ctrl+.). `defaultSettings` sets the settings until they're changed            |
| `ToolbeltBar`                         | The dock: a rounded bar floating off the edge of the page, centred and as long as what's in it. Drag it by its grip, or anywhere that isn't a control, to another edge; the nearest edge lights up and it lands there. The grip's arrow keys move it too                                    |
| `ToolbeltReadouts`, `ToolbeltReadout` | Live values at the start of the bar, in the settings' order, with a separator between each. A readout with `tool` opens that tool, and is listed in the settings by it, or by `id`. Those that don't fit beside the tools go in a +N hover card                                             |
| `ToolbeltTools`, `ToolbeltTool`       | Icon buttons for the tools at the end of the bar, on a muted fill while their tool is open, in the settings' order. Tools that don't fit go in a More (⋯) menu after the last one that does, so the other controls, such as Settings, stay in reach. The readouts keep up to 40% of the bar |
| `ToolbeltAction`, `ToolbeltHide`      | Icon buttons for one-off actions, and a hide button for bars that want one outside the settings                                                                                                                                                                                             |
| `ToolbeltSeparator`                   | A divider across the bar                                                                                                                                                                                                                                                                    |
| `ToolbeltWindow`, `ToolbeltPopover`   | The window and the popover themselves, for tools that open one some other way                                                                                                                                                                                                               |

## Layout

```
registry.json             Registry manifest: every item toolbelt publishes
registry/toolbelt/
  toolbar/                The toolbar's parts, and the settings
  tools/                  Built-in tools: viewport, design tokens, performance, screenshot
  hooks/                  Hooks shared by the toolbar and tools
  lib/                    Non-React helpers
app/_landing/             The landing page's sections, composed in app/page.tsx, and the setup prompt
app/docs/                 The docs page: the setup prompt, built-in tools, your own tools, by hand
app/demo/                 The public demo: the toolbelt over a made-up SaaS landing page, with the feature flags example
```

`pnpm registry:build` runs `shadcn build`, which writes each item to `public/r/<name>.json` (git-ignored). `pnpm build` builds the registry, then the site.

## Development

```bash
pnpm dev                  # site at http://localhost:3000, demo at /demo, playground at /playground (dev only),
                          # and /demo/many-tools: 24 empty tools, for testing the bar's layout
pnpm registry:build       # build registry items into public/r
pnpm icons                # after adding an <IconPlaceholder>: the icons the site draws it with
pnpm typecheck
pnpm lint
```

While the dev server runs, an item installs into another project with:

```bash
pnpm dlx shadcn@latest add http://localhost:3000/r/<name>.json
```

## Stack

Next.js 16 (App Router), Tailwind CSS 4 and shadcn/ui on Base UI (`base-nova`, preset `b0`). Icons are `IconPlaceholder`s, which the site draws from [`components/icon-placeholder`](components/icon-placeholder) in any of shadcn's icon libraries, Lucide by default.
