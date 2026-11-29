import { Bar, COLOR, renderPageImage, Skeleton } from "../_og/og-image"

export { contentType, size } from "../_og/og-image"

export const alt = "toolbelt demo: the toolbelt over a made-up SaaS app"

const FLAGS = [
  { name: "New billing page", on: true },
  { name: "Announcement bar", on: false },
]

function Toggle({ on }: { on: boolean }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: on ? "flex-end" : "flex-start",
        width: 36,
        height: 20,
        padding: 2,
        borderRadius: 999,
        background: on ? COLOR.foreground : "#d4d4d4",
      }}
    >
      <div
        style={{
          display: "flex",
          width: 16,
          height: 16,
          borderRadius: 999,
          background: COLOR.background,
        }}
      />
    </div>
  )
}

function DemoWindow() {
  return (
    <div
      style={{
        display: "flex",
        position: "relative",
        width: 440,
        height: 420,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: 440,
          height: 380,
          borderRadius: 20,
          border: `1px solid ${COLOR.border}`,
          background: COLOR.background,
          boxShadow: "0 10px 15px -3px rgba(0,0,0,0.08)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "flex",
            gap: 7,
            padding: "14px 16px",
            borderBottom: `1px solid ${COLOR.border}`,
          }}
        >
          {[0, 1, 2].map((dot) => (
            <div
              key={dot}
              style={{
                display: "flex",
                width: 11,
                height: 11,
                borderRadius: 999,
                background: COLOR.border,
              }}
            />
          ))}
        </div>
        <div style={{ display: "flex", flex: 1 }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 14,
              width: 110,
              padding: 18,
              borderRight: `1px solid ${COLOR.border}`,
            }}
          >
            <Skeleton width={56} strong />
            <Skeleton width={70} />
            <Skeleton width={62} />
            <Skeleton width={74} />
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 14,
              padding: 22,
              flex: 1,
            }}
          >
            <Skeleton width={150} height={18} strong />
            <div style={{ display: "flex", gap: 12, marginTop: 6 }}>
              {[0, 1].map((box) => (
                <div
                  key={box}
                  style={{
                    display: "flex",
                    flex: 1,
                    height: 70,
                    borderRadius: 12,
                    background: COLOR.muted,
                  }}
                />
              ))}
            </div>
            <Skeleton width="90%" />
            <Skeleton width="70%" />
          </div>
        </div>
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          position: "absolute",
          right: 12,
          bottom: 84,
          width: 260,
          gap: 14,
          padding: 18,
          borderRadius: 18,
          border: `1px solid ${COLOR.border}`,
          background: COLOR.background,
          boxShadow:
            "0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -4px rgba(0,0,0,0.1)",
        }}
      >
        <span style={{ fontSize: 16, fontWeight: 500 }}>Feature flags</span>
        {FLAGS.map((flag) => (
          <div
            key={flag.name}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontSize: 15,
              color: COLOR.mutedForeground,
            }}
          >
            <span>{flag.name}</span>
            <Toggle on={flag.on} />
          </div>
        ))}
      </div>
      <div
        style={{
          display: "flex",
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          justifyContent: "center",
        }}
      >
        <Bar active={3} />
      </div>
    </div>
  )
}

export default function Image() {
  return renderPageImage({
    eyebrow: "Live demo",
    title: "Try the live demo",
    description:
      "The built-in tools and a feature flags tool of the app's own.",
    visual: <DemoWindow />,
  })
}
