import { cn } from "@/lib/utils"

/**
 * The built-in tools as app icons: each a small drawing of what the tool
 * does on a tile of its own, as a dock's icons are, rather than a glyph on a
 * colour. Plain fills only, with no gradient or clip ids, so any number of
 * them can share a page. The tile itself is HTML, and clips the drawing
 */

/**
 * A macOS app icon's outline: the whole tile one superellipse (n of about 5,
 * so 2^2.3), where the browser draws corner shapes; a plain rounded square
 * elsewhere. Shadows and rings follow it, which a mask would cut off
 */
export const SQUIRCLE =
  "rounded-[22%] supports-[corner-shape:squircle]:rounded-[50%] supports-[corner-shape:squircle]:[corner-shape:superellipse(2.3)]"

/** The tile of an app icon without a colour of its own */
export const APP_TILE = "bg-linear-to-b from-zinc-700 to-zinc-900"

/** Each built-in tool's drawing, on a tile in its own colour */
const ART: Record<string, { tile: string; art: React.ReactNode }> = {
  // A graph on a dark screen, as Activity Monitor draws it
  performance: {
    tile: "bg-linear-to-b from-zinc-700 to-zinc-900",
    art: (
      <>
        <rect x="9" y="12" width="46" height="40" rx="6" fill="#09090b" />
        <rect
          x="9.5"
          y="12.5"
          width="45"
          height="39"
          rx="5.5"
          fill="none"
          stroke="#fff"
          strokeOpacity=".12"
        />
        <path
          d="M10 25.5h44M10 38.5h44M24.5 13v38M39.5 13v38"
          stroke="#fff"
          strokeOpacity=".07"
        />
        <path
          d="M12 44l6-4 6 2 6-12 6 4 6-12 6 5 4-6V49H12Z"
          fill="#34d399"
          fillOpacity=".22"
        />
        <path
          d="M12 44l6-4 6 2 6-12 6 4 6-12 6 5 4-6"
          fill="none"
          stroke="#34d399"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </>
    ),
  },
  // A monitor with a phone in front of it, each with a line or two of a page
  // on its screen; drawn a little smaller than the tile, for room around it
  viewport: {
    tile: "bg-linear-to-b from-blue-500 to-blue-700",
    art: (
      <g transform="translate(4.5 5) scale(.86)">
        <rect x="8" y="14" width="38" height="28" rx="4" fill="#fff" />
        <rect x="11" y="17" width="32" height="22" rx="2" fill="#3b82f6" />
        <rect x="14" y="21" width="12" height="3" rx="1.5" fill="#fff" />
        <rect
          x="14"
          y="27"
          width="20"
          height="2"
          rx="1"
          fill="#fff"
          fillOpacity=".5"
        />
        <rect
          x="14"
          y="31"
          width="15"
          height="2"
          rx="1"
          fill="#fff"
          fillOpacity=".5"
        />
        <rect x="24" y="42" width="6" height="5" fill="#fff" fillOpacity=".7" />
        <rect x="18" y="47" width="18" height="2.5" rx="1.25" fill="#fff" />
        {/* A ring in the tile's colour, so the phone stands clear of the monitor */}
        <rect
          x="35.5"
          y="20.5"
          width="21"
          height="33"
          rx="5.5"
          fill="#1d4ed8"
        />
        <rect x="37" y="22" width="18" height="30" rx="4" fill="#fff" />
        <rect x="39" y="24" width="14" height="26" rx="2.5" fill="#60a5fa" />
        <rect
          x="43.5"
          y="25.75"
          width="5"
          height="1.75"
          rx=".875"
          fill="#1e3a8a"
        />
        <rect x="41" y="31" width="8" height="2.5" rx="1.25" fill="#fff" />
        <rect
          x="41"
          y="36"
          width="10"
          height="2"
          rx="1"
          fill="#fff"
          fillOpacity=".55"
        />
        <rect
          x="41"
          y="40"
          width="7"
          height="2"
          rx="1"
          fill="#fff"
          fillOpacity=".55"
        />
      </g>
    ),
  },
  // A white camera on an orange tile
  screenshot: {
    tile: "bg-linear-to-b from-orange-400 to-orange-600",
    art: (
      <>
        <rect
          x="12"
          y="24.5"
          width="40"
          height="27"
          rx="6"
          fill="#000"
          fillOpacity=".35"
        />
        <path d="M23 22l3.5-6h11l3.5 6Z" fill="#e4e4e7" />
        <rect x="12" y="22" width="40" height="27" rx="6" fill="#fff" />
        <rect x="12" y="22" width="40" height="6" rx="3" fill="#f4f4f5" />
        <circle cx="32" cy="35.5" r="10" fill="#1c1917" />
        <circle cx="32" cy="35.5" r="6.75" fill="#44403c" />
        <circle cx="32" cy="35.5" r="3.25" fill="#0c0a09" />
        <circle cx="29" cy="32.5" r="2" fill="#fff" fillOpacity=".7" />
        <circle cx="45.5" cy="27" r="1.75" fill="#f97316" />
      </>
    ),
  },
  // A fan of colour swatches
  "design-tokens": {
    tile: "bg-linear-to-b from-violet-500 to-violet-700",
    art: (
      <>
        {[
          { rotate: -32, fill: "#34d399" },
          { rotate: -11, fill: "#fbbf24" },
          { rotate: 11, fill: "#f472b6" },
        ].map((swatch) => (
          <g key={swatch.rotate} transform={`rotate(${swatch.rotate} 32 47)`}>
            <rect
              x="26"
              y="11"
              width="12"
              height="38"
              rx="3"
              fill="#000"
              fillOpacity=".15"
              transform="translate(1 1.5)"
            />
            <rect
              x="26"
              y="11"
              width="12"
              height="38"
              rx="3"
              fill={swatch.fill}
            />
            <rect
              x="26"
              y="38"
              width="12"
              height="11"
              rx="3"
              fill="#fff"
              fillOpacity=".85"
            />
          </g>
        ))}
        <g transform="rotate(32 32 47)">
          <rect
            x="26"
            y="11"
            width="12"
            height="38"
            rx="3"
            fill="#000"
            fillOpacity=".15"
            transform="translate(1 1.5)"
          />
          <rect x="26" y="11" width="12" height="38" rx="3" fill="#fff" />
          <rect x="28.5" y="14" width="7" height="5" rx="1.25" fill="#8b5cf6" />
          <rect x="28.5" y="21" width="7" height="5" rx="1.25" fill="#c4b5fd" />
          <rect x="28.5" y="28" width="7" height="5" rx="1.25" fill="#ede9fe" />
        </g>
        <circle cx="32" cy="45" r="2" fill="#4c1d95" />
      </>
    ),
  },
}

/**
 * An app icon's tile: a squircle with a light top edge and a faint rim,
 * as icons on a dock have. Give it a background, and its drawing or logo
 */
export function AppTile({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  return (
    <span
      className={cn(
        "relative flex size-12 shrink-0 items-center justify-center overflow-hidden shadow-sm ring-1 ring-black/5 dark:ring-white/10",
        SQUIRCLE,
        className
      )}
    >
      {children}
      <span className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_1px_0_rgb(255_255_255/0.3),inset_0_0_0_1px_rgb(0_0_0/0.08)] [corner-shape:inherit]" />
    </span>
  )
}

/**
 * A built-in tool's app icon. Tools without a drawing get their glyph on a
 * plain tile
 */
export function AppIcon({
  name,
  icon,
  className,
}: {
  name: string
  icon: React.ReactNode
  className?: string
}) {
  const art = ART[name]
  return (
    <AppTile
      className={cn(
        art?.tile ?? APP_TILE,
        !art && "text-white [&_svg]:size-1/2",
        className
      )}
    >
      {art ? (
        <svg
          viewBox="0 0 64 64"
          aria-hidden="true"
          className="absolute inset-0 size-full"
        >
          {art.art}
        </svg>
      ) : (
        icon
      )}
    </AppTile>
  )
}
