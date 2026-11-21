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

export const RADII = ["0", "0.3rem", "0.5rem", "0.625rem", "0.75rem", "1rem"]

export const FONTS = [
  // As the site sets it, from next/font
  { name: "Inter", value: null },
  { name: "System", value: "ui-sans-serif, system-ui, sans-serif" },
  { name: "Serif", value: "ui-serif, Georgia, Cambria, serif" },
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
  return `html:root { ${declarations(root)} } html.dark { ${declarations(theme.dark)} }`
}
