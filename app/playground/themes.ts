/**
 * The playground's themes: what a project's globals.css might set, as CSS
 * variables for light and dark. Neutral is shadcn's default, as this site
 * ships; the rest change its base or its accent, as a project would
 */

type Tokens = Record<string, string>

export type PlaygroundTheme = {
  name: string
  /** The colour its swatch shows */
  swatch: string
  light: Tokens
  dark: Tokens
  /**
   * How it restyles shadcn's components, as a project that has edited its
   * components/ui would: CSS on their `data-slot`s, ahead of Tailwind's
   * layers, so it wins over their classes
   */
  components?: string
  /** The radius and font it's made for, picked along with it */
  radius?: string
  font?: string
}

/** An accent from a Tailwind hue: the primary, ring, charts and sidebar's */
function accent(
  shades: Record<50 | 300 | 400 | 500 | 600 | 700 | 800 | 950, string>,
  { darkText = false } = {}
): Pick<PlaygroundTheme, "light" | "dark"> {
  return {
    light: {
      "--primary": shades[600],
      "--primary-foreground": shades[50],
      "--ring": shades[400],
      "--chart-1": shades[300],
      "--chart-2": shades[500],
      "--chart-3": shades[600],
      "--chart-4": shades[700],
      "--chart-5": shades[800],
      "--sidebar-primary": shades[600],
      "--sidebar-primary-foreground": shades[50],
      "--sidebar-ring": shades[400],
    },
    dark: {
      "--primary": shades[500],
      "--primary-foreground": darkText ? shades[950] : shades[50],
      "--ring": shades[700],
      "--chart-1": shades[300],
      "--chart-2": shades[500],
      "--chart-3": shades[600],
      "--chart-4": shades[700],
      "--chart-5": shades[800],
      "--sidebar-primary": shades[500],
      "--sidebar-primary-foreground": darkText ? shades[950] : shades[50],
      "--sidebar-ring": shades[700],
    },
  }
}

// Tailwind's stone, for a warm base
const STONE = {
  50: "oklch(0.985 0.001 106.423)",
  100: "oklch(0.97 0.001 106.424)",
  200: "oklch(0.923 0.003 48.717)",
  400: "oklch(0.709 0.01 56.259)",
  500: "oklch(0.553 0.013 58.071)",
  800: "oklch(0.268 0.007 34.298)",
  900: "oklch(0.216 0.006 56.043)",
  950: "oklch(0.147 0.004 49.25)",
}

export const THEMES: PlaygroundTheme[] = [
  { name: "Neutral", swatch: "oklch(0.205 0 0)", light: {}, dark: {} },
  {
    name: "Stone",
    swatch: STONE[500],
    light: {
      "--background": "oklch(1 0 0)",
      "--foreground": STONE[950],
      "--card": "oklch(1 0 0)",
      "--card-foreground": STONE[950],
      "--popover": "oklch(1 0 0)",
      "--popover-foreground": STONE[950],
      "--primary": STONE[900],
      "--primary-foreground": STONE[50],
      "--secondary": STONE[100],
      "--secondary-foreground": STONE[900],
      "--muted": STONE[100],
      "--muted-foreground": STONE[500],
      "--accent": STONE[100],
      "--accent-foreground": STONE[900],
      "--border": STONE[200],
      "--input": STONE[200],
      "--ring": STONE[400],
      "--sidebar": STONE[50],
      "--sidebar-foreground": STONE[950],
      "--sidebar-primary": STONE[900],
      "--sidebar-primary-foreground": STONE[50],
      "--sidebar-accent": STONE[100],
      "--sidebar-accent-foreground": STONE[900],
      "--sidebar-border": STONE[200],
      "--sidebar-ring": STONE[400],
    },
    dark: {
      "--background": STONE[950],
      "--foreground": STONE[50],
      "--card": STONE[900],
      "--card-foreground": STONE[50],
      "--popover": STONE[900],
      "--popover-foreground": STONE[50],
      "--primary": STONE[200],
      "--primary-foreground": STONE[900],
      "--secondary": STONE[800],
      "--secondary-foreground": STONE[50],
      "--muted": STONE[800],
      "--muted-foreground": STONE[400],
      "--accent": STONE[800],
      "--accent-foreground": STONE[50],
      "--ring": STONE[500],
      "--sidebar": STONE[900],
      "--sidebar-foreground": STONE[50],
      "--sidebar-primary": STONE[200],
      "--sidebar-primary-foreground": STONE[900],
      "--sidebar-accent": STONE[800],
      "--sidebar-accent-foreground": STONE[50],
      "--sidebar-ring": STONE[500],
    },
  },
  {
    name: "Blue",
    swatch: "oklch(0.546 0.245 262.881)",
    ...accent({
      50: "oklch(0.97 0.014 254.604)",
      300: "oklch(0.809 0.105 251.813)",
      400: "oklch(0.707 0.165 254.624)",
      500: "oklch(0.623 0.214 259.815)",
      600: "oklch(0.546 0.245 262.881)",
      700: "oklch(0.488 0.243 264.376)",
      800: "oklch(0.424 0.199 265.638)",
      950: "oklch(0.282 0.091 267.935)",
    }),
  },
  {
    name: "Violet",
    swatch: "oklch(0.541 0.281 293.009)",
    ...accent({
      50: "oklch(0.969 0.016 293.756)",
      300: "oklch(0.811 0.111 293.571)",
      400: "oklch(0.702 0.183 293.541)",
      500: "oklch(0.606 0.25 292.717)",
      600: "oklch(0.541 0.281 293.009)",
      700: "oklch(0.491 0.27 292.581)",
      800: "oklch(0.432 0.232 292.759)",
      950: "oklch(0.283 0.141 291.089)",
    }),
  },
  {
    name: "Rose",
    swatch: "oklch(0.586 0.253 17.585)",
    ...accent({
      50: "oklch(0.969 0.015 12.422)",
      300: "oklch(0.81 0.117 11.638)",
      400: "oklch(0.712 0.194 13.428)",
      500: "oklch(0.645 0.246 16.439)",
      600: "oklch(0.586 0.253 17.585)",
      700: "oklch(0.514 0.222 16.935)",
      800: "oklch(0.455 0.188 13.697)",
      950: "oklch(0.271 0.105 12.094)",
    }),
  },
  {
    name: "Green",
    swatch: "oklch(0.527 0.154 150.069)",
    ...accent(
      {
        50: "oklch(0.982 0.018 155.826)",
        300: "oklch(0.871 0.15 154.449)",
        400: "oklch(0.792 0.209 151.711)",
        500: "oklch(0.723 0.219 149.579)",
        // The darker shade leads in light mode, for white text on it
        600: "oklch(0.527 0.154 150.069)",
        700: "oklch(0.448 0.119 151.328)",
        800: "oklch(0.393 0.095 152.535)",
        950: "oklch(0.266 0.065 152.934)",
      },
      { darkText: true }
    ),
  },
  {
    name: "Orange",
    swatch: "oklch(0.646 0.222 41.116)",
    ...accent(
      {
        50: "oklch(0.98 0.016 73.684)",
        300: "oklch(0.837 0.128 66.29)",
        400: "oklch(0.75 0.183 55.934)",
        500: "oklch(0.705 0.213 47.604)",
        600: "oklch(0.553 0.195 38.402)",
        700: "oklch(0.47 0.157 37.304)",
        800: "oklch(0.408 0.123 38.172)",
        950: "oklch(0.266 0.079 36.259)",
      },
      { darkText: true }
    ),
  },
]

/** Everything drawn as a control: the parts a restyle starts with */
const CONTROLS = `[data-slot="button"], [data-slot="toggle"], [data-slot="toggle-group-item"], [data-slot="select-trigger"], [data-slot="input-group"], [data-slot="input"], [data-slot="textarea"]`

/** Everything that floats over the page */
const FLOATING = `[data-slot="popover-content"], [data-slot="select-content"], [data-slot="dropdown-menu-content"], [data-slot="hover-card-content"], [data-slot="tooltip-content"]`

/**
 * Themes that go past tokens: each restyles shadcn's components heavily, as
 * a project with a strong look of its own does. The toolbelt is built from
 * its own components, so it takes the tokens and none of the restyle
 */
export const RESTYLED_THEMES: PlaygroundTheme[] = [
  {
    name: "Brutal",
    swatch: "oklch(0.88 0.17 95)",
    radius: "0",
    font: "System",
    light: {
      "--background": "oklch(0.97 0.03 95)",
      "--foreground": "oklch(0.15 0 0)",
      "--card": "oklch(1 0 0)",
      "--card-foreground": "oklch(0.15 0 0)",
      "--popover": "oklch(1 0 0)",
      "--popover-foreground": "oklch(0.15 0 0)",
      "--primary": "oklch(0.88 0.17 95)",
      "--primary-foreground": "oklch(0.15 0 0)",
      "--secondary": "oklch(0.82 0.1 230)",
      "--secondary-foreground": "oklch(0.15 0 0)",
      "--muted": "oklch(0.92 0.04 95)",
      "--muted-foreground": "oklch(0.35 0 0)",
      "--accent": "oklch(0.84 0.13 350)",
      "--accent-foreground": "oklch(0.15 0 0)",
      "--border": "oklch(0.15 0 0)",
      "--input": "oklch(0.15 0 0)",
      "--ring": "oklch(0.15 0 0)",
      "--chart-1": "oklch(0.88 0.17 95)",
      "--chart-2": "oklch(0.72 0.17 350)",
      "--chart-3": "oklch(0.7 0.14 230)",
      "--chart-4": "oklch(0.75 0.18 145)",
      "--chart-5": "oklch(0.65 0.2 30)",
      "--sidebar": "oklch(0.93 0.06 95)",
      "--sidebar-foreground": "oklch(0.15 0 0)",
      "--sidebar-primary": "oklch(0.15 0 0)",
      "--sidebar-primary-foreground": "oklch(0.97 0.03 95)",
      "--sidebar-accent": "oklch(0.88 0.17 95)",
      "--sidebar-accent-foreground": "oklch(0.15 0 0)",
      "--sidebar-border": "oklch(0.15 0 0)",
      "--sidebar-ring": "oklch(0.15 0 0)",
    },
    dark: {
      "--background": "oklch(0.18 0.01 95)",
      "--foreground": "oklch(0.97 0.03 95)",
      "--card": "oklch(0.23 0.01 95)",
      "--card-foreground": "oklch(0.97 0.03 95)",
      "--popover": "oklch(0.23 0.01 95)",
      "--popover-foreground": "oklch(0.97 0.03 95)",
      "--primary": "oklch(0.88 0.17 95)",
      "--primary-foreground": "oklch(0.15 0 0)",
      "--secondary": "oklch(0.45 0.1 230)",
      "--secondary-foreground": "oklch(0.97 0.03 95)",
      "--muted": "oklch(0.27 0.01 95)",
      "--muted-foreground": "oklch(0.78 0.03 95)",
      "--accent": "oklch(0.55 0.15 350)",
      "--accent-foreground": "oklch(0.97 0.03 95)",
      "--border": "oklch(0.97 0.03 95)",
      "--input": "oklch(0.97 0.03 95)",
      "--ring": "oklch(0.97 0.03 95)",
      "--sidebar": "oklch(0.22 0.01 95)",
      "--sidebar-foreground": "oklch(0.97 0.03 95)",
      "--sidebar-primary": "oklch(0.88 0.17 95)",
      "--sidebar-primary-foreground": "oklch(0.15 0 0)",
      "--sidebar-accent": "oklch(0.3 0.03 95)",
      "--sidebar-accent-foreground": "oklch(0.97 0.03 95)",
      "--sidebar-border": "oklch(0.97 0.03 95)",
      "--sidebar-ring": "oklch(0.97 0.03 95)",
    },
    components: `
      ${CONTROLS} {
        border: 2px solid var(--foreground);
        box-shadow: 3px 3px 0 var(--foreground);
        font-weight: 700;
        transition: translate 80ms, box-shadow 80ms;
      }
      [data-slot="button"] { text-transform: uppercase; letter-spacing: 0.04em; }
      :is(${CONTROLS}):hover { translate: -1px -1px; box-shadow: 4px 4px 0 var(--foreground); }
      :is(${CONTROLS}):active { translate: 2px 2px; box-shadow: 1px 1px 0 var(--foreground); }
      :is([data-slot="toggle"], [data-slot="toggle-group-item"])[aria-pressed="true"] {
        background: var(--primary); color: var(--primary-foreground);
      }
      [data-slot="toggle-group"] { gap: 0.5rem; }
      [data-slot="tabs-trigger"][data-active] { background: var(--primary); color: var(--primary-foreground); }
      [data-slot="tabs-trigger"]::after { display: none; }
      [data-slot="switch"] { border: 2px solid var(--foreground); border-radius: 0; height: 1.25rem; }
      [data-slot="switch-thumb"] { border-radius: 0; background: var(--foreground); }
      [data-slot="switch"][data-checked] [data-slot="switch-thumb"] { background: var(--primary-foreground); }
      [data-slot="kbd"] { border: 2px solid currentColor; font-weight: 700; }
      ${FLOATING}, [data-slot="card"] {
        border: 2px solid var(--foreground); box-shadow: 5px 5px 0 var(--foreground);
      }
      [data-slot="card"] { box-shadow: 8px 8px 0 var(--foreground); }
      [data-slot="badge"] { border: 2px solid var(--foreground); font-weight: 700; text-transform: uppercase; }
    `,
  },
  {
    name: "Bubblegum",
    swatch: "oklch(0.72 0.18 350)",
    radius: "1rem",
    font: "Rounded",
    light: {
      "--background": "oklch(0.985 0.012 340)",
      "--foreground": "oklch(0.32 0.08 320)",
      "--card": "oklch(1 0 0)",
      "--card-foreground": "oklch(0.32 0.08 320)",
      "--popover": "oklch(1 0 0)",
      "--popover-foreground": "oklch(0.32 0.08 320)",
      "--primary": "oklch(0.62 0.21 350)",
      "--primary-foreground": "oklch(0.99 0.01 340)",
      "--secondary": "oklch(0.94 0.04 300)",
      "--secondary-foreground": "oklch(0.4 0.12 300)",
      "--muted": "oklch(0.95 0.025 330)",
      "--muted-foreground": "oklch(0.55 0.08 320)",
      "--accent": "oklch(0.93 0.05 200)",
      "--accent-foreground": "oklch(0.38 0.08 220)",
      "--border": "oklch(0.9 0.04 330)",
      "--input": "oklch(0.9 0.04 330)",
      "--ring": "oklch(0.75 0.15 350)",
      "--chart-1": "oklch(0.8 0.12 350)",
      "--chart-2": "oklch(0.78 0.12 300)",
      "--chart-3": "oklch(0.82 0.1 200)",
      "--chart-4": "oklch(0.86 0.12 95)",
      "--chart-5": "oklch(0.8 0.13 150)",
      "--sidebar": "oklch(0.97 0.02 330)",
      "--sidebar-foreground": "oklch(0.32 0.08 320)",
      "--sidebar-primary": "oklch(0.62 0.21 350)",
      "--sidebar-primary-foreground": "oklch(0.99 0.01 340)",
      "--sidebar-accent": "oklch(0.93 0.05 330)",
      "--sidebar-accent-foreground": "oklch(0.32 0.08 320)",
      "--sidebar-border": "oklch(0.9 0.04 330)",
      "--sidebar-ring": "oklch(0.75 0.15 350)",
    },
    dark: {
      "--background": "oklch(0.2 0.04 310)",
      "--foreground": "oklch(0.95 0.03 330)",
      "--card": "oklch(0.25 0.05 310)",
      "--card-foreground": "oklch(0.95 0.03 330)",
      "--popover": "oklch(0.25 0.05 310)",
      "--popover-foreground": "oklch(0.95 0.03 330)",
      "--primary": "oklch(0.72 0.18 350)",
      "--primary-foreground": "oklch(0.2 0.05 330)",
      "--secondary": "oklch(0.32 0.07 300)",
      "--secondary-foreground": "oklch(0.95 0.03 330)",
      "--muted": "oklch(0.3 0.05 310)",
      "--muted-foreground": "oklch(0.78 0.06 330)",
      "--accent": "oklch(0.35 0.07 220)",
      "--accent-foreground": "oklch(0.95 0.03 330)",
      "--border": "oklch(0.38 0.07 320)",
      "--input": "oklch(0.38 0.07 320)",
      "--ring": "oklch(0.72 0.18 350)",
      "--chart-1": "oklch(0.72 0.18 350)",
      "--chart-2": "oklch(0.7 0.15 300)",
      "--chart-3": "oklch(0.75 0.12 200)",
      "--chart-4": "oklch(0.82 0.13 95)",
      "--chart-5": "oklch(0.74 0.15 150)",
      "--sidebar": "oklch(0.23 0.05 310)",
      "--sidebar-foreground": "oklch(0.95 0.03 330)",
      "--sidebar-primary": "oklch(0.72 0.18 350)",
      "--sidebar-primary-foreground": "oklch(0.2 0.05 330)",
      "--sidebar-accent": "oklch(0.32 0.07 310)",
      "--sidebar-accent-foreground": "oklch(0.95 0.03 330)",
      "--sidebar-border": "oklch(0.38 0.07 320)",
      "--sidebar-ring": "oklch(0.72 0.18 350)",
    },
    components: `
      ${CONTROLS}, [data-slot="tabs-list"], [data-slot="tabs-trigger"], [data-slot="kbd"], [data-slot="badge"] {
        border-radius: 9999px;
      }
      [data-slot="button"][class~="bg-primary"] {
        background-image: linear-gradient(135deg, var(--primary), color-mix(in oklch, var(--primary), oklch(0.7 0.2 300) 60%));
        box-shadow: 0 4px 0 color-mix(in oklch, var(--primary) 55%, black), 0 8px 18px -6px var(--primary);
      }
      :is([data-slot="toggle"], [data-slot="toggle-group-item"])[aria-pressed="true"] {
        background: var(--primary); color: var(--primary-foreground);
        box-shadow: 0 3px 0 color-mix(in oklch, var(--primary) 55%, black);
      }
      [data-slot="toggle-group"] { gap: 0.25rem; }
      [data-slot="tabs-list"] { background: var(--muted); padding: 0.25rem; height: auto; }
      [data-slot="tabs-trigger"][data-active] {
        background: var(--background); color: var(--primary);
        box-shadow: 0 2px 8px -2px color-mix(in oklch, var(--primary) 50%, transparent);
      }
      [data-slot="tabs-trigger"]::after { display: none; }
      [data-slot="switch"][data-checked] { background-image: linear-gradient(90deg, var(--primary), oklch(0.7 0.2 300)); }
      ${FLOATING}, [data-slot="card"] {
        border-radius: 1.5rem; border: 2px solid var(--border);
        box-shadow: 0 18px 40px -16px color-mix(in oklch, var(--primary) 55%, transparent);
      }
      [data-slot="tooltip-content"] { border-radius: 9999px; }
    `,
  },
  {
    name: "Terminal",
    swatch: "oklch(0.8 0.2 145)",
    radius: "0",
    font: "Mono",
    light: {
      "--background": "oklch(0.97 0.015 110)",
      "--foreground": "oklch(0.35 0.1 145)",
      "--card": "oklch(0.95 0.02 110)",
      "--card-foreground": "oklch(0.35 0.1 145)",
      "--popover": "oklch(0.95 0.02 110)",
      "--popover-foreground": "oklch(0.35 0.1 145)",
      "--primary": "oklch(0.45 0.13 145)",
      "--primary-foreground": "oklch(0.97 0.015 110)",
      "--secondary": "oklch(0.9 0.04 145)",
      "--secondary-foreground": "oklch(0.35 0.1 145)",
      "--muted": "oklch(0.92 0.03 120)",
      "--muted-foreground": "oklch(0.5 0.08 145)",
      "--accent": "oklch(0.9 0.05 145)",
      "--accent-foreground": "oklch(0.3 0.1 145)",
      "--border": "oklch(0.6 0.1 145)",
      "--input": "oklch(0.6 0.1 145)",
      "--ring": "oklch(0.45 0.13 145)",
      "--chart-1": "oklch(0.45 0.13 145)",
      "--chart-2": "oklch(0.6 0.15 145)",
      "--chart-3": "oklch(0.7 0.15 145)",
      "--chart-4": "oklch(0.55 0.12 95)",
      "--chart-5": "oklch(0.4 0.08 145)",
      "--sidebar": "oklch(0.94 0.02 110)",
      "--sidebar-foreground": "oklch(0.35 0.1 145)",
      "--sidebar-primary": "oklch(0.45 0.13 145)",
      "--sidebar-primary-foreground": "oklch(0.97 0.015 110)",
      "--sidebar-accent": "oklch(0.9 0.05 145)",
      "--sidebar-accent-foreground": "oklch(0.3 0.1 145)",
      "--sidebar-border": "oklch(0.6 0.1 145)",
      "--sidebar-ring": "oklch(0.45 0.13 145)",
    },
    dark: {
      "--background": "oklch(0.13 0.01 150)",
      "--foreground": "oklch(0.86 0.19 145)",
      "--card": "oklch(0.16 0.015 150)",
      "--card-foreground": "oklch(0.86 0.19 145)",
      "--popover": "oklch(0.16 0.015 150)",
      "--popover-foreground": "oklch(0.86 0.19 145)",
      "--primary": "oklch(0.86 0.19 145)",
      "--primary-foreground": "oklch(0.13 0.01 150)",
      "--secondary": "oklch(0.22 0.03 150)",
      "--secondary-foreground": "oklch(0.86 0.19 145)",
      "--muted": "oklch(0.2 0.02 150)",
      "--muted-foreground": "oklch(0.65 0.13 145)",
      "--accent": "oklch(0.25 0.05 150)",
      "--accent-foreground": "oklch(0.9 0.19 145)",
      "--border": "oklch(0.5 0.13 145 / 60%)",
      "--input": "oklch(0.5 0.13 145 / 60%)",
      "--ring": "oklch(0.86 0.19 145)",
      "--chart-1": "oklch(0.86 0.19 145)",
      "--chart-2": "oklch(0.6 0.15 145)",
      "--chart-3": "oklch(0.75 0.17 145)",
      "--chart-4": "oklch(0.8 0.15 95)",
      "--chart-5": "oklch(0.45 0.1 145)",
      "--sidebar": "oklch(0.15 0.015 150)",
      "--sidebar-foreground": "oklch(0.86 0.19 145)",
      "--sidebar-primary": "oklch(0.86 0.19 145)",
      "--sidebar-primary-foreground": "oklch(0.13 0.01 150)",
      "--sidebar-accent": "oklch(0.22 0.04 150)",
      "--sidebar-accent-foreground": "oklch(0.9 0.19 145)",
      "--sidebar-border": "oklch(0.5 0.13 145 / 60%)",
      "--sidebar-ring": "oklch(0.86 0.19 145)",
    },
    components: `
      ${CONTROLS}, [data-slot="kbd"], [data-slot="badge"] {
        border: 1px dashed currentColor; box-shadow: none; text-transform: lowercase;
      }
      [data-slot="button"][class~="bg-primary"]::before { content: "["; }
      [data-slot="button"][class~="bg-primary"]::after { content: "]"; }
      :is([data-slot="toggle"], [data-slot="toggle-group-item"])[aria-pressed="true"] {
        background: var(--primary); color: var(--primary-foreground); border-style: solid;
      }
      [data-slot="toggle-group"] { gap: 0.375rem; }
      [data-slot="tabs-trigger"] { text-transform: lowercase; }
      [data-slot="tabs-trigger"][data-active]::before { content: "> "; white-space: pre; }
      [data-slot="tabs-trigger"]::after { display: none; }
      [data-slot="switch"], [data-slot="switch-thumb"] { border-radius: 0; }
      ${FLOATING}, [data-slot="card"] {
        border: 1px solid var(--border); box-shadow: 0 0 0 1px var(--background), 0 0 24px -8px color-mix(in oklch, var(--primary) 50%, transparent);
      }
      ::selection { background: var(--primary); color: var(--primary-foreground); }
    `,
  },
]

export const RADII = ["0", "0.3rem", "0.5rem", "0.625rem", "0.75rem", "1rem"]

export const FONTS = [
  // As the site sets it, from next/font
  { name: "Inter", value: null },
  { name: "System", value: "ui-sans-serif, system-ui, sans-serif" },
  { name: "Serif", value: "ui-serif, Georgia, Cambria, serif" },
  {
    name: "Rounded",
    value: "ui-rounded, 'SF Pro Rounded', system-ui, sans-serif",
  },
  { name: "Mono", value: "var(--font-mono)" },
]

/**
 * The CSS a project's globals.css would have for these choices: tokens on
 * the root, and the dark ones under `.dark`. `html` ahead of each, so they
 * win over the site's own globals.css
 */
export function themeCss({
  theme,
  radius,
  font,
}: {
  theme: PlaygroundTheme
  radius: string
  font: string | null
}) {
  const declarations = (tokens: Tokens) =>
    Object.entries(tokens)
      .map(([name, value]) => `${name}: ${value};`)
      .join(" ")
  const root = {
    ...theme.light,
    "--radius": radius,
    ...(font ? { "--font-sans": font } : {}),
  }
  // A restyle reaches the app's components, not the toolbelt's own, as
  // editing components/ui would
  const components = theme.components
    ? `@scope (:root) to ([data-toolbelt-ui]) { ${theme.components} }`
    : ""
  return `html:root { ${declarations(root)} } html.dark { ${declarations(theme.dark)} } ${components}`
}

type CssRules = { [selector: string]: string | CssRules }

/** A registry item's `css`, as the stylesheet the shadcn CLI writes from it */
export function cssFromRules(rules: CssRules): string {
  return Object.entries(rules)
    .map(([key, value]) =>
      typeof value === "string"
        ? `${key}: ${value};`
        : `${key} { ${cssFromRules(value)} }`
    )
    .join(" ")
}
