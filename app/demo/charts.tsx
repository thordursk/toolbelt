"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

const niceMax = (value: number) => {
  const step = 10 ** Math.floor(Math.log10(value))
  return Math.ceil(value / step) * step
}

const TICKS = [1, 0.75, 0.5, 0.25, 0]

const tickIndexes = (count: number, wanted: number) =>
  count <= wanted
    ? Array.from({ length: count }, (_, index) => index)
    : Array.from({ length: wanted }, (_, index) =>
        Math.round((index * (count - 1)) / (wanted - 1))
      )

function Tooltip({
  x,
  title,
  rows,
}: {
  x: number
  title: string
  rows: { label: string; value: string; swatch?: string }[]
}) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute top-0 z-10 flex min-w-32 flex-col gap-1 rounded-md border bg-popover px-2.5 py-2 text-xs text-popover-foreground shadow-md",
        x > 60 ? "-translate-x-[calc(100%+0.75rem)]" : "translate-x-3"
      )}
      style={{ left: `${x}%` }}
    >
      <span className="text-muted-foreground">{title}</span>
      {rows.map((row) => (
        <span key={row.label} className="flex items-center gap-2">
          {row.swatch && (
            <span className={cn("size-2 shrink-0 rounded-[2px]", row.swatch)} />
          )}
          <span className="flex-1">{row.label}</span>
          <span className="font-medium tabular-nums">{row.value}</span>
        </span>
      ))}
    </div>
  )
}

function Frame({
  max,
  format,
  labels,
  children,
}: {
  max: number
  format: (value: number) => string
  labels: { at: number; text: string }[]
  children: React.ReactNode
}) {
  return (
    <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-2 text-xs text-muted-foreground">
      <div className="flex h-52 flex-col justify-between text-right tabular-nums">
        {TICKS.map((tick) => (
          <span key={tick} className="-my-1.5 leading-3">
            {format(max * tick)}
          </span>
        ))}
      </div>
      <div className="relative h-52">
        {TICKS.map((tick) => (
          <div
            key={tick}
            aria-hidden="true"
            className={cn(
              "absolute inset-x-0 border-t",
              tick === 0 ? "border-border" : "border-dashed border-border/70"
            )}
            style={{ top: `${(1 - tick) * 100}%` }}
          />
        ))}
        {children}
      </div>
      <div />
      <div className="relative h-4">
        {labels.map((label, index) => (
          <span
            key={label.text + index}
            className={cn(
              "absolute whitespace-nowrap",
              index === 0
                ? "translate-x-0"
                : index === labels.length - 1
                  ? "-translate-x-full"
                  : "-translate-x-1/2"
            )}
            style={{ left: `${label.at}%` }}
          >
            {label.text}
          </span>
        ))}
      </div>
    </div>
  )
}

export function LineChart({
  data,
  format,
  label,
}: {
  data: { label: string; value: number }[]
  format: (value: number) => string
  label: string
}) {
  const [active, setActive] = React.useState<number | null>(null)
  const gradient = React.useId().replace(/:/g, "")
  const max = niceMax(Math.max(...data.map((point) => point.value)))
  const x = (index: number) =>
    data.length === 1 ? 50 : (index / (data.length - 1)) * 100
  const y = (value: number) => 100 - (value / max) * 100
  const line = data
    .map((point, index) => `${index ? "L" : "M"}${x(index)},${y(point.value)}`)
    .join(" ")
  const point = active === null ? null : data[active]

  return (
    <Frame
      max={max}
      format={format}
      labels={tickIndexes(data.length, 5).map((index) => ({
        at: x(index),
        text: data[index].label,
      }))}
    >
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        role="img"
        aria-label={label}
        className="absolute inset-0 size-full overflow-visible text-foreground"
      >
        <defs>
          <linearGradient id={gradient} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity={0.14} />
            <stop offset="100%" stopColor="currentColor" stopOpacity={0} />
          </linearGradient>
        </defs>
        <path d={`${line} L100,100 L0,100 Z`} fill={`url(#${gradient})`} />
        <path
          d={line}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {point && active !== null && (
        <>
          <div
            aria-hidden="true"
            className="absolute inset-y-0 border-l border-foreground/30"
            style={{ left: `${x(active)}%` }}
          />
          <div
            aria-hidden="true"
            className="absolute size-2.5 -translate-1/2 rounded-full border-2 border-background bg-foreground"
            style={{ left: `${x(active)}%`, top: `${y(point.value)}%` }}
          />
          <Tooltip
            x={x(active)}
            title={point.label}
            rows={[{ label, value: format(point.value) }]}
          />
        </>
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        onPointerMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect()
          const ratio = (event.clientX - rect.left) / rect.width
          setActive(
            Math.min(
              data.length - 1,
              Math.max(0, Math.round(ratio * (data.length - 1)))
            )
          )
        }}
        onPointerLeave={() => setActive(null)}
      />
    </Frame>
  )
}

const SHADES = ["bg-foreground/25", "bg-foreground/55", "bg-foreground"]

export function StackedBarChart({
  data,
  series,
  format,
  label,
}: {
  data: { label: string; values: number[] }[]
  series: readonly string[]
  format: (value: number) => string
  label: string
}) {
  const [active, setActive] = React.useState<number | null>(null)
  const totals = data.map((bar) => bar.values.reduce((sum, v) => sum + v, 0))
  const max = niceMax(Math.max(...totals))
  const center = (index: number) => ((index + 0.5) / data.length) * 100
  const bar = active === null ? null : data[active]

  return (
    <div className="flex flex-col gap-4">
      <Frame
        max={max}
        format={format}
        labels={tickIndexes(data.length, 4).map((index) => ({
          at: center(index),
          text: data[index].label,
        }))}
      >
        <div
          role="img"
          aria-label={label}
          className="absolute inset-0 flex items-end gap-[3%]"
          onPointerLeave={() => setActive(null)}
        >
          {data.map((item, index) => (
            <div
              key={item.label + index}
              className={cn(
                "flex h-full flex-1 flex-col-reverse transition-opacity duration-150",
                active !== null && active !== index && "opacity-40"
              )}
              onPointerEnter={() => setActive(index)}
            >
              {item.values.map((value, part) => (
                <div
                  key={series[part]}
                  className={cn(
                    SHADES[part],
                    "border-t border-background first:border-t-0 last:rounded-t-[3px]"
                  )}
                  style={{ height: `${(value / max) * 100}%` }}
                />
              ))}
            </div>
          ))}
        </div>
        {bar && active !== null && (
          <Tooltip
            x={center(active)}
            title={bar.label}
            rows={[...series]
              .map((name, part) => ({
                label: name,
                value: format(bar.values[part]),
                swatch: SHADES[part],
              }))
              .reverse()}
          />
        )}
      </Frame>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {[...series].reverse().map((name) => (
          <span key={name} className="flex items-center gap-1.5">
            <span
              className={cn(
                "size-2 rounded-[2px]",
                SHADES[series.indexOf(name)]
              )}
            />
            {name}
          </span>
        ))}
      </div>
    </div>
  )
}
