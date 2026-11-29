import { ImageResponse } from "next/og"

export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

const COLOR = {
  background: "#ffffff",
  foreground: "#0a0a0a",
  muted: "#f5f5f5",
  mutedForeground: "#737373",
  border: "#e5e5e5",
  green: "#10b981",
}

const SHADOW =
  "0 10px 15px -3px rgba(0,0,0,0.08), 0 4px 6px -4px rgba(0,0,0,0.08)"

const FONT_CSS =
  "https://fonts.googleapis.com/css2?family=Outfit:wght@600&family=Inter:wght@400;500&family=Geist+Mono:wght@400"

type FontFace = {
  name: string
  data: ArrayBuffer
  weight: 400 | 500 | 600
  style: "normal"
}

async function loadFonts(): Promise<FontFace[]> {
  const css = await fetch(FONT_CSS).then((response) => response.text())
  const faces = [...css.matchAll(/@font-face\s*{([^}]*)}/g)].map(
    ([, body]) => ({
      name: body.match(/font-family:\s*'([^']+)'/)![1],
      weight: Number(body.match(/font-weight:\s*(\d+)/)![1]) as 400 | 500 | 600,
      url: body.match(/src:\s*url\(([^)]+)\)/)![1],
    })
  )
  return Promise.all(
    faces.map(async ({ name, weight, url }) => ({
      name,
      weight,
      style: "normal" as const,
      data: await fetch(url).then((response) => response.arrayBuffer()),
    }))
  )
}

let fonts: Promise<FontFace[]> | undefined

type IconNode = [string, Record<string, string>][]

const ICONS = {
  activity: [
    [
      "path",
      {
        d: "M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2",
      },
    ],
  ],
  camera: [
    [
      "path",
      {
        d: "M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z",
      },
    ],
    ["circle", { cx: "12", cy: "13", r: "3" }],
  ],
  viewport: [
    ["path", { d: "M18 8V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h8" }],
    ["path", { d: "M10 19v-3.96 3.15" }],
    ["path", { d: "M7 19h5" }],
    ["rect", { width: "6", height: "10", x: "16", y: "12", rx: "2" }],
  ],
  flag: [
    [
      "path",
      {
        d: "M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528",
      },
    ],
  ],
  grip: [
    ["circle", { cx: "9", cy: "12", r: "1" }],
    ["circle", { cx: "9", cy: "5", r: "1" }],
    ["circle", { cx: "9", cy: "19", r: "1" }],
    ["circle", { cx: "15", cy: "12", r: "1" }],
    ["circle", { cx: "15", cy: "5", r: "1" }],
    ["circle", { cx: "15", cy: "19", r: "1" }],
  ],
  ellipsis: [
    ["circle", { cx: "12", cy: "12", r: "1" }],
    ["circle", { cx: "12", cy: "5", r: "1" }],
    ["circle", { cx: "12", cy: "19", r: "1" }],
  ],
} satisfies Record<string, IconNode>

type IconName = keyof typeof ICONS

function Icon({
  name,
  size,
  color,
}: {
  name: IconName
  size: number
  color: string
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {(ICONS[name] as IconNode).map(([Tag, attributes], index) => (
        <Tag key={index} {...attributes} />
      ))}
    </svg>
  )
}

function Logo({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <rect
        x="2.75"
        y="3.75"
        width="18.5"
        height="16.5"
        rx="4"
        stroke={COLOR.foreground}
        strokeWidth="1.5"
      />
      <rect
        x="2"
        y="14.5"
        width="20"
        height="6.5"
        rx="3"
        fill={COLOR.foreground}
      />
      <circle cx="6.5" cy="17.75" r="1" fill={COLOR.background} />
      <circle cx="9.5" cy="17.75" r="1" fill={COLOR.background} />
    </svg>
  )
}

function Wordmark() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
      <Logo size={40} />
      <span
        style={{
          fontFamily: "Outfit",
          fontWeight: 600,
          fontSize: 34,
          letterSpacing: "-0.02em",
          color: COLOR.foreground,
        }}
      >
        toolbelt
      </span>
    </div>
  )
}

function Headline({
  text,
  size,
  align = "start",
}: {
  text: string
  size: number
  align?: "start" | "center"
}) {
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: align === "center" ? "center" : "flex-start",
        width: "100%",
        columnGap: Math.round(size * 0.24),
        fontFamily: "Outfit",
        fontWeight: 600,
        fontSize: size,
        lineHeight: 1.05,
      }}
    >
      {text.split(" ").map((word, index) => (
        <div key={index} style={{ display: "flex" }}>
          {[...word].map((letter, position) => (
            <span key={position}>{letter}</span>
          ))}
        </div>
      ))}
    </div>
  )
}

function Divider({ scale }: { scale: number }) {
  return (
    <div
      style={{
        display: "flex",
        width: 1,
        height: 20 * scale,
        background: COLOR.border,
      }}
    />
  )
}

export function Bar({
  scale = 1,
  tools = ["activity", "viewport", "camera", "flag"],
  active = 1,
  readout = "60",
}: {
  scale?: number
  tools?: IconName[]
  active?: number
  readout?: string
}) {
  const button = 38 * scale
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 6 * scale,
        height: 56 * scale,
        padding: 8 * scale,
        borderRadius: 22 * scale,
        border: `1px solid ${COLOR.border}`,
        background: COLOR.background,
        boxShadow: SHADOW,
        fontFamily: "Geist Mono",
        fontSize: 14 * scale,
        color: COLOR.mutedForeground,
      }}
    >
      <div
        style={{ display: "flex", width: 20 * scale, justifyContent: "center" }}
      >
        <Icon name="grip" size={16 * scale} color="#a3a3a3" />
      </div>
      <Divider scale={scale} />
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8 * scale,
          padding: `0 ${12 * scale}px`,
        }}
      >
        <div
          style={{
            display: "flex",
            width: 8 * scale,
            height: 8 * scale,
            borderRadius: 999,
            background: COLOR.green,
          }}
        />
        <span style={{ color: COLOR.foreground }}>{readout}</span>
        <span>fps</span>
      </div>
      <Divider scale={scale} />
      <div style={{ display: "flex" }}>
        {tools.map((tool, index) => (
          <div
            key={tool}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: button,
              height: button,
              borderRadius: 14 * scale,
              background: index === active ? COLOR.muted : "transparent",
            }}
          >
            <Icon
              name={tool}
              size={20 * scale}
              color={
                index === active ? COLOR.foreground : COLOR.mutedForeground
              }
            />
          </div>
        ))}
      </div>
      <Divider scale={scale} />
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: button,
          height: button,
        }}
      >
        <Icon name="ellipsis" size={20 * scale} color={COLOR.mutedForeground} />
      </div>
    </div>
  )
}

export function Card({
  width,
  children,
  padding = 24,
}: {
  width?: number
  children: React.ReactNode
  padding?: number
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width,
        padding,
        borderRadius: 24,
        border: `1px solid ${COLOR.border}`,
        background: COLOR.background,
        boxShadow: SHADOW,
      }}
    >
      {children}
    </div>
  )
}

export function Skeleton({
  width,
  height = 14,
  strong = false,
}: {
  width: number | string
  height?: number
  strong?: boolean
}) {
  return (
    <div
      style={{
        display: "flex",
        width,
        height,
        borderRadius: 999,
        background: strong ? "#d4d4d4" : COLOR.muted,
      }}
    />
  )
}

export { COLOR }

function Backdrop() {
  return (
    <svg
      width={size.width}
      height={size.height}
      viewBox={`0 0 ${size.width} ${size.height}`}
      style={{ position: "absolute", inset: 0 }}
    >
      <defs>
        <pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse">
          <circle cx="12" cy="12" r="1.5" fill="rgba(10,10,10,0.16)" />
        </pattern>
        <radialGradient id="fade" cx="50%" cy="0%" r="75%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <mask id="fade-mask">
          <rect width="100%" height="100%" fill="url(#fade)" />
        </mask>
      </defs>
      <rect
        width="100%"
        height="100%"
        fill="url(#dots)"
        mask="url(#fade-mask)"
      />
    </svg>
  )
}

async function render(children: React.ReactNode) {
  fonts ??= loadFonts()
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        position: "relative",
        width: "100%",
        height: "100%",
        background: COLOR.background,
        fontFamily: "Inter",
        color: COLOR.foreground,
      }}
    >
      <Backdrop />
      {children}
    </div>,
    { ...size, fonts: await fonts }
  )
}

export function renderHomeImage({
  title,
  description,
}: {
  title: string
  description: string
}) {
  return render(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        padding: "0 72px 24px",
      }}
    >
      <Wordmark />
      <div style={{ display: "flex", width: "100%", marginTop: 56 }}>
        <Headline text={title} size={72} align="center" />
      </div>
      <span
        style={{
          marginTop: 24,
          fontSize: 30,
          color: COLOR.mutedForeground,
        }}
      >
        {description}
      </span>
      <div style={{ display: "flex", marginTop: 64 }}>
        <Bar scale={1.6} />
      </div>
    </div>
  )
}

export function renderPageImage({
  eyebrow,
  title,
  description,
  visual,
}: {
  eyebrow: string
  title: string
  description: string
  visual: React.ReactNode
}) {
  return render(
    <div
      style={{
        display: "flex",
        width: "100%",
        padding: "64px 72px",
        gap: 56,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: 560,
          flexShrink: 0,
        }}
      >
        <Wordmark />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span
            style={{
              fontWeight: 500,
              fontSize: 26,
              color: COLOR.mutedForeground,
            }}
          >
            {eyebrow}
          </span>
          <div style={{ display: "flex", marginTop: 16 }}>
            <Headline text={title} size={64} />
          </div>
          <span
            style={{
              marginTop: 24,
              fontSize: 28,
              lineHeight: 1.35,
              color: COLOR.mutedForeground,
            }}
          >
            {description}
          </span>
        </div>
      </div>
      <div
        style={{
          display: "flex",
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {visual}
      </div>
    </div>
  )
}
