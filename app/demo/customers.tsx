"use client"

import * as React from "react"

import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

import { CUSTOMERS, type CustomerStatus, type Plan } from "./data"
import { ICONS, PageTitle, Segmented, Table } from "./parts"

const money = (value: number) =>
  value === 0 ? "—" : `$${value.toLocaleString("en-US")}`

const STATUS_DOT: Record<CustomerStatus, string> = {
  Active: "bg-foreground",
  Trial: "bg-foreground/35",
  "Past due": "bg-destructive",
}

export function CustomerTable({
  customers,
  compact,
}: {
  customers: typeof CUSTOMERS
  compact: boolean
}) {
  return (
    <Table
      compact={compact}
      head={[
        { label: "Customer" },
        { label: "Plan" },
        { label: "Status" },
        { label: "Seats", align: "right" },
        { label: "MRR", align: "right" },
        { label: "Since", className: "hidden sm:table-cell" },
      ]}
    >
      {customers.map((customer) => (
        <tr key={customer.name}>
          <td>
            <div className="flex flex-col">
              <span className="font-medium">{customer.name}</span>
              <span
                className={cn(
                  "text-xs text-muted-foreground",
                  compact && "hidden"
                )}
              >
                {customer.domain}
              </span>
            </div>
          </td>
          <td>
            <Badge variant={customer.plan === "Free" ? "outline" : "secondary"}>
              {customer.plan}
            </Badge>
          </td>
          <td>
            <span className="flex items-center gap-2">
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  STATUS_DOT[customer.status]
                )}
              />
              {customer.status}
            </span>
          </td>
          <td className="text-right tabular-nums">{customer.seats}</td>
          <td className="text-right tabular-nums">{money(customer.mrr)}</td>
          <td className="hidden text-muted-foreground sm:table-cell">
            {customer.since}
          </td>
        </tr>
      ))}
    </Table>
  )
}

const PLAN_FILTERS: readonly { id: Plan | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "Free", label: "Free" },
  { id: "Pro", label: "Pro" },
  { id: "Team", label: "Team" },
]

export function Customers({ compact }: { compact: boolean }) {
  const [query, setQuery] = React.useState("")
  const [plan, setPlan] = React.useState<Plan | "all">("all")
  const needle = query.trim().toLowerCase()
  const shown = CUSTOMERS.filter(
    (customer) =>
      (plan === "all" || customer.plan === plan) &&
      (customer.name.toLowerCase().includes(needle) ||
        customer.domain.includes(needle))
  )
  const mrr = shown.reduce((sum, customer) => sum + customer.mrr, 0)

  return (
    <div className="flex flex-col gap-6">
      <PageTitle
        title="Customers"
        description="Every workspace on Acme, their plan and what they pay."
      />
      <Card className="gap-0 py-0">
        <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex h-8 w-full items-center gap-2 rounded-lg border bg-transparent px-2.5 text-muted-foreground focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 sm:w-64 dark:bg-input/30 [&>svg]:size-4">
            {ICONS.search}
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search customers"
              aria-label="Search customers"
              className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
          </label>
          <Segmented
            label="Plan"
            value={plan}
            options={PLAN_FILTERS}
            onChange={setPlan}
          />
        </div>
        {shown.length > 0 ? (
          <CustomerTable customers={shown} compact={compact} />
        ) : (
          <p className="px-6 py-12 text-center text-sm text-muted-foreground">
            No customers match “{query}”.
          </p>
        )}
        <div className="flex justify-between border-t px-6 py-3 text-xs text-muted-foreground">
          <span>
            {shown.length} {shown.length === 1 ? "customer" : "customers"}
          </span>
          <span className="tabular-nums">{money(mrr)} MRR</span>
        </div>
      </Card>
    </div>
  )
}
