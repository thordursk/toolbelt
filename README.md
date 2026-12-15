# toolbelt

A React devtools toolbar you own. One bar for every devtool, installed into your project with shadcn, so you and your agent can read it and change it.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/toolbar-dark.png">
    <img src="docs/images/toolbar-light.png" alt="The toolbelt bar: a grip to drag it to any edge, a live frame rate readout, buttons for the tools, and a settings menu" width="421">
  </picture>
</p>

It comes with four built-in tools, takes in the devtools you already use, and makes it easy to build the ones only your app needs: feature flags, a role switcher, mock data, the API you're pointed at.

## Get started

Paste the setup prompt into your coding agent. Copy it from the site's `/docs` page, or from [`app/_landing/setup-prompt.ts`](app/_landing/setup-prompt.ts).

Your agent will:

1. Ask which built-in tools you want, which of your current devtools to move into the bar, and whether to use your app's theme or the toolbelt's.
2. Install the bar and the tools you picked.
3. Move your devtools into the bar.
4. Suggest a few tools for your app, and build the ones you pick.

Then press ⌘. (Ctrl+. on Windows and Linux) to hide and show it.

### By hand

Add the registry to `components.json`:

```json
{
  "registries": {
    "@toolbelt": "https://toolbelt.doddi.dev/r/{name}.json"
  }
}
```

Add the bar, its settings and any built-in tools:

```bash
pnpm dlx shadcn@latest add @toolbelt/toolbelt @toolbelt/toolbelt-settings @toolbelt/performance @toolbelt/viewport
```

Everything lands in `components/toolbelt/`, with its own UI components in `toolbelt/ui/`. Your `components/ui` isn't touched.

Compose the bar in a client component and render it in your root layout, in development only:

```tsx
<body>
  {children}
  {process.env.NODE_ENV === "development" && <DevToolbelt />}
</body>
```

## Built-in tools

| Tool            | What it does                                                                         |
| --------------- | ------------------------------------------------------------------------------------ |
| `performance`   | Frame rate, blocking time, React commits, Web Vitals and the slowest interactions    |
| `viewport`      | Your app at any screen size in a same-origin iframe, so media queries really match   |
| `screenshot`    | A PNG of the screen, the full page or one element, without the toolbelt on it        |
| `design-tokens` | Your colour, radius and type tokens, copied in any format, plus an element inspector |

The `/docs` page has a prompt for each one. They're plain `ToolbeltTool`s, the same as yours, so read one to see how a bigger tool fits together.

## Your own tools

The easiest way is to ask your agent:

> Add a toolbelt tool that overrides our feature flags, with a readout of how many are on

A tool is an id, a label, an icon and your content:

```tsx
<ToolbeltTool id="flags" label="Flags" icon={<FlagIcon />}>
  <FeatureFlagsPanel />
</ToolbeltTool>
```

It gets a button in the bar, a window that remembers where it was, a place in the settings, and a spot in the More menu when the bar runs out of room. The rest you'll reach for:

- `display="popover"` for quick tools, and `width`/`height` to size them
- `active` puts a dot on the button while the tool is changing the page
- `<ToolbeltReadout tool="flags">` shows a live value in the bar that opens the tool
- `usePersistedState(key, fallback)` keeps state across reloads and tabs
- `useToolbelt()` opens, closes and toggles tools from inside the toolbelt

For a full example, see [`app/demo/feature-flags.tsx`](app/demo/feature-flags.tsx).

## Devtools you already use

Anything that renders a panel fits in a tool:

```tsx
<ToolbeltTool id="query" label="Query" icon={<DatabaseIcon />}>
  <ReactQueryDevtoolsPanel />
</ToolbeltTool>
```

`/docs` has prompts for TanStack Query, TanStack Router, React Scan, Agentation and Mock Service Worker.

## Theme and icons

The toolbelt uses your theme's tokens, so it looks like your app and follows it when you change it. To give it shadcn's default look instead, add `@toolbelt/toolbelt-theme`. It only applies inside the toolbelt.

Icons come from whichever library your `components.json` names. The shadcn CLI swaps them in on install, so you get ordinary imports.

## Settings

`@toolbelt/toolbelt-settings` adds a cog to the bar. From it you can move the bar to any edge, make the page leave room for it, show, hide and reorder tools and readouts, and reset things. Pass your own children to pick which rows show, or to add your own.

## Development

```bash
pnpm dev              # site on :3000, with /docs, /demo and /playground
pnpm registry:build   # build the registry into public/r
pnpm test
pnpm typecheck
pnpm lint
```

While the dev server runs, install any item into another project:

```bash
pnpm dlx shadcn@latest add http://localhost:3000/r/<name>.json
```

The registry's source is in `registry/toolbelt/`, the site in `app/`, and the setup prompt in `app/_landing/setup-prompt.ts`. Decisions are recorded in [`docs/adr`](docs/adr).

Built with Next.js 16, Tailwind CSS 4 and shadcn/ui on Base UI.

## Contributing

Bug reports, ideas and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) to get set up, and [SECURITY.md](SECURITY.md) to report a vulnerability.

## License

[MIT](LICENSE)
