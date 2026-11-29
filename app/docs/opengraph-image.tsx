import { Bar, Card, COLOR, renderPageImage } from "../_og/og-image"

export { contentType, size } from "../_og/og-image"

export const alt = "toolbelt docs: how toolbelt works"

const FILES = ["toolbelt.tsx", "performance.tsx", "viewport.tsx"]

function Install() {
  return (
    <div
      style={{ display: "flex", flexDirection: "column", alignItems: "center" }}
    >
      <Card width={420} padding={24}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 12,
            fontFamily: "Geist Mono",
            fontSize: 16,
            color: COLOR.mutedForeground,
          }}
        >
          <div style={{ display: "flex", gap: 10 }}>
            <span>$</span>
            <span style={{ color: COLOR.foreground }}>
              shadcn add @toolbelt/toolbelt
            </span>
          </div>
          {FILES.map((file) => (
            <div key={file} style={{ display: "flex", gap: 10 }}>
              <span style={{ color: COLOR.green }}>✓</span>
              <span>components/toolbelt/{file}</span>
            </div>
          ))}
        </div>
      </Card>
      <div style={{ display: "flex", marginTop: 32 }}>
        <Bar active={0} />
      </div>
    </div>
  )
}

export default function Image() {
  return renderPageImage({
    eyebrow: "Docs",
    title: "How toolbelt works",
    description: "The built-in tools, your own, and the ones you already use.",
    visual: <Install />,
  })
}
