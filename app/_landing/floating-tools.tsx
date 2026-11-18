"use client"

import * as React from "react"
import { useTheme } from "next-themes"

import { cn } from "@/lib/utils"

import {
  AgentationLogo,
  DatabaseLogo,
  ReactQueryLogo,
  ReactScanLogo,
  TanStackLogo,
} from "./logos"
import { APP_TILE, AppIcon, AppTile, SQUIRCLE } from "./app-icons"
import { BUILT_IN_TOOLS } from "./site"

/**
 * Tools floating around the hero's heading, as app icons: the built-in ones as
 * drawings on tiles in their colours, and popular devtools as their logos on
 * tiles in their brands' colours. Beside
 * the heading on wide screens, and in a row above it on narrow ones. Clicked,
 * one launches: a motion and a burst picked at random each time, and a label
 * of its own rising out of it. Screenshot also flashes the screen, Design
 * tokens flips the theme, and React Scan outlines itself
 */

type Tile = {
  name: string
  /** Its side in px */
  size: number
  /** Degrees */
  rotate: number
  /** Where it floats on wide screens, within the hero's text */
  position: React.CSSProperties
  /** The sparks' colour when it launches */
  spark: string
  /** What it says when it launches; picked from at random */
  says: string[]
} & (
  | { builtIn: string }
  | {
      logo: React.ReactNode
      /** The tile's background and the logo's colour, in the brand's colours */
      tile: string
    }
)

export const TILES: Tile[] = [
  {
    name: "TanStack Query",
    says: ["Refetched", "Cache hit", "Stale → fresh", "3 queries"],
    logo: <ReactQueryLogo />,
    tile: "bg-linear-to-b from-[#ff5d6c] to-[#e3253a] text-white",
    spark: "#ff4154",
    size: 60,
    rotate: -8,
    position: { left: "4%", top: "20%" },
  },
  {
    name: "Performance",
    says: ["60 fps", "0 ms blocked", "Smooth", "LCP 0.8 s"],
    builtIn: "performance",
    spark: "#34d399",
    size: 52,
    rotate: 6,
    position: { left: "17%", top: "13%" },
  },
  {
    name: "TanStack Router",
    says: ["→ /demo", "→ /pricing", "Route matched", "Preloaded"],
    logo: <TanStackLogo />,
    tile: "bg-linear-to-b from-[#fbf8f1] to-[#ebe2cf] text-[#121212]",
    spark: "#e8c36a",
    size: 46,
    rotate: 7,
    position: { left: "10%", top: "52%" },
  },
  {
    name: "Viewport",
    says: ["393 × 852", "820 × 1180", "1440 × 900", "md → sm"],
    builtIn: "viewport",
    spark: "#3b82f6",
    size: 56,
    rotate: -5,
    position: { left: "2%", top: "80%" },
  },
  {
    name: "Agentation",
    says: ["Note added", "Fix this padding", "Copied for your agent"],
    logo: <AgentationLogo />,
    tile: "bg-linear-to-b from-[#33a0ff] to-[#0074e8] text-white",
    spark: "#0088ff",
    size: 44,
    rotate: -7,
    position: { right: "17%", top: "14%" },
  },
  {
    name: "React Scan",
    says: ["×3 renders", "Rendered", "Memo this?"],
    logo: <ReactScanLogo />,
    tile: "bg-linear-to-b from-[#8d7ef0] to-[#5f4cd8] text-white",
    spark: "#7a68e7",
    size: 60,
    rotate: 8,
    position: { right: "4%", top: "24%" },
  },
  {
    name: "Screenshot",
    says: ["Snap!", "Copied PNG", "Cheese"],
    builtIn: "screenshot",
    spark: "#f97316",
    size: 48,
    rotate: -6,
    position: { right: "13%", top: "52%" },
  },
  {
    name: "Database",
    says: [
      "Postgres · connected",
      "Pool 4 / 10",
      "12 ms ping",
      "Migrations up to date",
    ],
    logo: <DatabaseLogo />,
    // Drawn on a tile's canvas, so set a little under it, not as a bare mark
    tile: cn(APP_TILE, "[&_svg]:size-[84%]"),
    spark: "#4ade80",
    size: 52,
    rotate: 5,
    position: { right: "2%", top: "80%" },
  },
  {
    name: "Design tokens",
    says: ["Theme flipped", "--primary", "Contrast 7.2:1"],
    builtIn: "design-tokens",
    spark: "#a78bfa",
    size: 40,
    rotate: 9,
    position: { left: "17%", top: "33%" },
  },
]

function TileIcon({ tile }: { tile: Tile }) {
  if ("builtIn" in tile) {
    const tool = BUILT_IN_TOOLS.find((item) => item.name === tile.builtIn)
    return (
      <AppIcon
        name={tile.builtIn}
        icon={tool?.icon}
        className="size-full shadow-xl"
      />
    )
  }
  return (
    <AppTile
      className={cn("size-full shadow-xl [&_svg]:size-[58%]", tile.tile)}
    >
      {tile.logo}
    </AppTile>
  )
}

const MOTIONS = [
  "motion-safe:animate-launch-bounce",
  "motion-safe:animate-launch-spin",
  "motion-safe:animate-launch-wiggle",
  "motion-safe:animate-launch-jelly",
  "motion-safe:animate-launch-flip",
]

const BURSTS = ["ring", "fountain", "confetti"] as const

type Launch = {
  count: number
  motion: number
  burst: (typeof BURSTS)[number]
  /** How many particles, and how far they fly, as a share of the default */
  particles: number
  reach: number
  says: string
}

const pick = <T,>(list: readonly T[]) =>
  list[Math.floor(Math.random() * list.length)]

/** Another index than `previous`, so a launch never repeats the last one */
const pickOther = (length: number, previous: number | undefined) => {
  const index = Math.floor(Math.random() * (length - 1))
  return previous === undefined || index < previous ? index : index + 1
}

/** Colours for confetti beyond the tile's own */
const CONFETTI = ["#facc15", "#34d399", "#60a5fa", "#f472b6", "#ffffff"]

/** Particles thrown out from the tile's middle: a ring, a fountain or confetti */
function Burst({
  launch,
  color,
  reach,
}: {
  launch: Launch
  color: string
  reach: number
}) {
  const distance = reach * launch.reach
  return (
    <span className="pointer-events-none absolute inset-0 motion-reduce:hidden">
      {Array.from({ length: launch.particles }, (_, index) => {
        const angle = (index / launch.particles) * Math.PI * 2
        // Every other one flies a little further, so the burst isn't even
        const far = distance * (index % 2 ? 0.95 : 1.25)
        if (launch.burst === "fountain") {
          const spread = (index / (launch.particles - 1) - 0.5) * 2
          return (
            <span
              key={index}
              className="absolute top-1/2 left-1/2 size-1.5 animate-fountain rounded-full"
              style={
                {
                  background: color,
                  animationDelay: `${(index % 3) * 40}ms`,
                  "--dx": `${spread * distance * 0.9}px`,
                  "--rise": `${distance * (0.9 + (index % 3) * 0.25)}px`,
                } as React.CSSProperties
              }
            />
          )
        }
        if (launch.burst === "confetti") {
          return (
            <span
              key={index}
              className="absolute top-1/2 left-1/2 h-1 w-2 animate-confetti rounded-[1px]"
              style={
                {
                  background:
                    index % 3 ? CONFETTI[index % CONFETTI.length] : color,
                  "--dx": `${Math.cos(angle) * far}px`,
                  "--dy": `${Math.sin(angle) * far + distance * 0.3}px`,
                  "--spin": `${(index % 2 ? 1 : -1) * (180 + index * 40)}deg`,
                } as React.CSSProperties
              }
            />
          )
        }
        return (
          <span
            key={index}
            className="absolute top-1/2 left-1/2 size-1.5 animate-spark rounded-full"
            style={
              {
                background: color,
                "--dx": `${Math.cos(angle) * far}px`,
                "--dy": `${Math.sin(angle) * far}px`,
              } as React.CSSProperties
            }
          />
        )
      })}
    </span>
  )
}

/** What the tile says as it launches, rising out of its top */
function Says({ children }: { children: string }) {
  return (
    <span className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-1 animate-rise rounded-full bg-foreground px-2 py-0.5 font-mono text-[0.6875rem] whitespace-nowrap text-background opacity-0 shadow-lg motion-reduce:hidden">
      {children}
    </span>
  )
}

/** Each tile bobs on its own beat, so they never move together */
const beat = (index: number): React.CSSProperties => ({
  animationDelay: `${-index * 1.7}s`,
  animationDuration: `${6 + (index % 3)}s`,
})

/** How many times each tile has launched, and what launching does */
function useLaunches() {
  const { resolvedTheme, setTheme } = useTheme()
  const [launches, setLaunches] = React.useState<Record<string, Launch>>({})
  const [flashes, setFlashes] = React.useState(0)

  const launch = (tile: Tile) => {
    setLaunches((previous) => {
      const last = previous[tile.name]
      return {
        ...previous,
        [tile.name]: {
          count: (last?.count ?? 0) + 1,
          motion: pickOther(MOTIONS.length, last?.motion),
          burst: pick(BURSTS),
          particles: 8 + Math.floor(Math.random() * 7),
          reach: 0.8 + Math.random() * 0.5,
          says: pick(
            tile.says.length > 1
              ? tile.says.filter((line) => line !== last?.says)
              : tile.says
          ),
        },
      }
    })
    if (tile.name === "Screenshot") setFlashes((count) => count + 1)
    if (tile.name === "Design tokens")
      setTheme(resolvedTheme === "dark" ? "light" : "dark")
  }

  // The Screenshot tile's flash, over the whole screen; remounted per flash
  const flash = flashes > 0 && (
    <span
      key={flashes}
      className="pointer-events-none fixed inset-0 z-50 animate-flash bg-white opacity-0 motion-reduce:hidden"
    />
  )

  return { launches, launch, flash }
}

/** A floating tile that launches when clicked */
function LaunchTile({
  tile,
  launch,
  onLaunch,
  rotate,
  sparkReach,
}: {
  tile: Tile
  launch: Launch | undefined
  onLaunch: () => void
  rotate: number
  sparkReach: number
}) {
  const count = launch?.count ?? 0
  return (
    <>
      <button
        type="button"
        tabIndex={-1}
        onClick={onLaunch}
        className="block size-full cursor-pointer"
      >
        {/* Remounted per launch, so the bounce plays again */}
        <span
          key={count}
          className={cn(
            "block size-full transition-[scale] duration-200 group-hover:scale-110 active:scale-95",
            launch && MOTIONS[launch.motion]
          )}
          style={
            {
              "--tilt": `${rotate}deg`,
              rotate: "var(--tilt)",
            } as React.CSSProperties
          }
        >
          <TileIcon tile={tile} />
        </span>
      </button>
      {launch && (
        <React.Fragment key={count}>
          <Burst launch={launch} color={tile.spark} reach={sparkReach} />
          {tile.name === "React Scan" && (
            <span
              className={cn(
                "pointer-events-none absolute -inset-1.5 animate-outline border-2 border-[#7a68e7] motion-reduce:hidden",
                SQUIRCLE
              )}
            />
          )}
          <Says>{launch.says}</Says>
        </React.Fragment>
      )}
    </>
  )
}

/** Beside the heading, on screens wide enough to leave it room */
export function FloatingTools() {
  const { launches, launch, flash } = useLaunches()
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 hidden xl:block"
    >
      {TILES.map((tile, index) => (
        <span
          key={tile.name}
          className="group pointer-events-auto absolute motion-safe:animate-float"
          style={{
            ...tile.position,
            ...beat(index),
            width: tile.size,
            height: tile.size,
          }}
        >
          <LaunchTile
            tile={tile}
            launch={launches[tile.name]}
            onLaunch={() => launch(tile)}
            rotate={tile.rotate}
            sparkReach={tile.size * 0.85}
          />
        </span>
      ))}
      {flash}
    </div>
  )
}

/** In a row above the heading, where there's no room beside it */
export function FloatingToolsRow() {
  const { launches, launch, flash } = useLaunches()
  return (
    <div
      aria-hidden="true"
      className="mb-8 flex items-center justify-center gap-2.5 sm:gap-3 xl:hidden"
    >
      {TILES.slice(0, 6).map((tile, index) => (
        <span
          key={tile.name}
          className="group relative size-10 motion-safe:animate-float sm:size-12"
          style={beat(index)}
        >
          <LaunchTile
            tile={tile}
            launch={launches[tile.name]}
            onLaunch={() => launch(tile)}
            rotate={tile.rotate / 1.5}
            sparkReach={36}
          />
        </span>
      ))}
      {flash}
    </div>
  )
}
