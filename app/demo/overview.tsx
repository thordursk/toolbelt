"use client"

import * as React from "react"

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

import { LineChart, StackedBarChart } from "./charts"
import { CustomerTable } from "./customers"
import {
  CUSTOMERS,
  PLAN_SERIES,
  RANGES,
  STATS,
  revenueSeries,
  signupSeries,
  type RangeId,
} from "./data"
import { ICONS, Segmented, Toolbar } from "./parts"

const dollars = (value: number) =>
  value >= 1000 ? `$${(value / 1000).toFixed(1)}k` : `$${Math.round(value)}`

const count = (value: number) => Math.round(value).toLocaleString("en-US")

function Stat({
  label,
  value,
  change,
}: {
  label: string
  value: string
  change: number
}) {
  return (
    <Card size="sm">
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <span className="text-2xl font-semibold tracking-tight tabular-nums">
          {value}
        </span>
      </CardHeader>
      <CardContent className="flex items-center gap-1.5 text-xs text-muted-foreground [&>svg]:size-3.5">
        {change >= 0 ? ICONS.up : ICONS.down}
        <span className="font-medium text-foreground tabular-nums">
          {change > 0 ? "+" : ""}
          {change}%
        </span>
        vs the period before
      </CardContent>
    </Card>
  )
}

export function Overview({ compact }: { compact: boolean }) {
  const [range, setRange] = React.useState<RangeId>("30d")
  const revenue = React.useMemo(() => revenueSeries(range), [range])
  const signups = React.useMemo(() => signupSeries(range), [range])
  const rangeLabel = RANGES.find((item) => item.id === range)!.label
  const top = [...CUSTOMERS].sort((a, b) => b.mrr - a.mrr).slice(0, 5)

  return (
    <div className="flex flex-col gap-6">
      <Toolbar>
        <span className="text-sm text-muted-foreground">
          The last {rangeLabel}
        </span>
        <div className="ml-auto">
          <Segmented
            label="Range"
            value={range}
            options={RANGES.map((item) => ({ id: item.id, label: item.id }))}
            onChange={setRange}
          />
        </div>
      </Toolbar>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {STATS[range].map((stat) => (
          <Stat key={stat.label} {...stat} />
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-5">
        <Card className="xl:col-span-3">
          <CardHeader>
            <CardTitle>Revenue</CardTitle>
            <CardDescription>Daily, the last {rangeLabel}</CardDescription>
          </CardHeader>
          <CardContent>
            <LineChart data={revenue} format={dollars} label="Revenue" />
          </CardContent>
        </Card>
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Signups by plan</CardTitle>
            <CardDescription>The last {rangeLabel}</CardDescription>
          </CardHeader>
          <CardContent>
            <StackedBarChart
              data={signups}
              series={PLAN_SERIES}
              format={count}
              label="Signups by plan"
            />
          </CardContent>
        </Card>
      </div>

      <Card className="gap-0 pb-0">
        <CardHeader className="border-b pb-4">
          <CardTitle>Top customers</CardTitle>
          <CardDescription>By monthly recurring revenue</CardDescription>
          <CardAction>
            <a
              href="#customers"
              className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground [&>svg]:size-3.5 [&>svg]:transition-transform hover:[&>svg]:translate-x-0.5"
            >
              View all
              {ICONS.arrow}
            </a>
          </CardAction>
        </CardHeader>
        <CustomerTable customers={top} compact={compact} />
      </Card>
    </div>
  )
}
