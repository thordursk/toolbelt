import * as React from "react"

import { cn } from "@/lib/utils"

export const SQUIRCLE =
  "rounded-[22%] supports-[corner-shape:squircle]:rounded-[50%] supports-[corner-shape:squircle]:[corner-shape:superellipse(2.3)]"

export const APP_TILE = "bg-linear-to-b from-zinc-700 to-zinc-900"

function ViewportArt() {
  const knockout = React.useId()
  return (
    <>
      <mask id={knockout}>
        <rect width="64" height="64" fill="#fff" />
        <rect
          x="35.03"
          y="22.63"
          width="18.06"
          height="28.38"
          rx="4.73"
          fill="#000"
        />
      </mask>
      <g mask={`url(#${knockout})`}>
        <rect
          x="11.38"
          y="17.04"
          width="32.68"
          height="24.08"
          rx="3.44"
          fill="#fff"
        />
        <rect
          x="13.96"
          y="19.62"
          width="27.52"
          height="18.92"
          rx="1.72"
          fill="#3b82f6"
        />
        <rect
          x="16.54"
          y="23.06"
          width="10.32"
          height="2.58"
          rx="1.29"
          fill="#fff"
        />
        <rect
          x="16.54"
          y="28.22"
          width="17.2"
          height="1.72"
          rx=".86"
          fill="#fff"
          fillOpacity=".5"
        />
        <rect
          x="16.54"
          y="31.66"
          width="12.9"
          height="1.72"
          rx=".86"
          fill="#fff"
          fillOpacity=".5"
        />
        <rect
          x="25.14"
          y="41.12"
          width="5.16"
          height="4.3"
          fill="#fff"
          fillOpacity=".7"
        />
        <rect
          x="19.98"
          y="45.42"
          width="15.48"
          height="2.15"
          rx="1.075"
          fill="#fff"
        />
      </g>
      <rect
        x="36.32"
        y="23.92"
        width="15.48"
        height="25.8"
        rx="3.44"
        fill="#fff"
      />
      <rect
        x="38.04"
        y="25.64"
        width="12.04"
        height="22.36"
        rx="2.15"
        fill="#60a5fa"
      />
      <rect
        x="41.91"
        y="27.145"
        width="4.3"
        height="1.505"
        rx=".7525"
        fill="#1e3a8a"
      />
      <rect
        x="39.76"
        y="31.66"
        width="6.88"
        height="2.15"
        rx="1.075"
        fill="#fff"
      />
      <rect
        x="39.76"
        y="35.96"
        width="8.6"
        height="1.72"
        rx=".86"
        fill="#fff"
        fillOpacity=".55"
      />
      <rect
        x="39.76"
        y="39.4"
        width="6.02"
        height="1.72"
        rx=".86"
        fill="#fff"
        fillOpacity=".55"
      />
    </>
  )
}

const ART: Record<string, { tile: string; Art: React.ComponentType }> = {
  performance: {
    tile: "bg-linear-to-b from-zinc-700 to-zinc-900",
    Art: () => (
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
  viewport: {
    tile: "bg-linear-to-b from-blue-500 to-blue-700",
    Art: ViewportArt,
  },
  screenshot: {
    tile: "bg-linear-to-b from-orange-400 to-orange-600",
    Art: () => (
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
  "design-tokens": {
    tile: "bg-linear-to-b from-violet-500 to-violet-700",
    Art: () => (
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
          <art.Art />
        </svg>
      ) : (
        icon
      )}
    </AppTile>
  )
}
