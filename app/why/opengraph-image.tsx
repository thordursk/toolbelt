import { Bar, Card, COLOR, renderPageImage, Skeleton } from "../_og/og-image"

export { contentType, size } from "../_og/og-image"

export const alt =
  "Why toolbelt: agents write the code, you still have to check it"

const STATES = ["Empty", "Loading", "Full", "Error"]

function States() {
  return (
    <div
      style={{ display: "flex", flexDirection: "column", alignItems: "center" }}
    >
      <Card width={420} padding={20}>
        <div
          style={{
            display: "flex",
            padding: 4,
            borderRadius: 999,
            background: COLOR.muted,
            fontSize: 17,
            fontWeight: 500,
          }}
        >
          {STATES.map((state, index) => (
            <div
              key={state}
              style={{
                display: "flex",
                flex: 1,
                justifyContent: "center",
                padding: "8px 0",
                borderRadius: 999,
                background: index === 0 ? COLOR.background : "transparent",
                color: index === 0 ? COLOR.foreground : COLOR.mutedForeground,
                boxShadow: index === 0 ? "0 1px 3px rgba(0,0,0,0.1)" : "none",
              }}
            >
              {state}
            </div>
          ))}
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 14,
            marginTop: 20,
            padding: "36px 0",
            borderRadius: 16,
            border: `2px dashed ${COLOR.border}`,
          }}
        >
          <span style={{ fontSize: 20, fontWeight: 500 }}>No projects yet</span>
          <Skeleton width={180} />
        </div>
      </Card>
      <div style={{ display: "flex", marginTop: 32 }}>
        <Bar active={3} />
      </div>
    </div>
  )
}

export default function Image() {
  return renderPageImage({
    eyebrow: "Why toolbelt",
    title: "Agents write the code. You still have to check it.",
    description: "Every state, every flow, one click away.",
    visual: <States />,
  })
}
