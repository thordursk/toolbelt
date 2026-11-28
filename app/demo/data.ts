export const RANGES = [
  { id: "7d", label: "7 days", days: 7, buckets: 7 },
  { id: "30d", label: "30 days", days: 30, buckets: 15 },
  { id: "90d", label: "90 days", days: 90, buckets: 13 },
] as const

export type RangeId = (typeof RANGES)[number]["id"]

const TODAY = Date.UTC(2026, 10, 28)
const DAY = 24 * 60 * 60 * 1000

const dayLabel = (daysAgo: number) =>
  new Date(TODAY - daysAgo * DAY).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  })

const wobble = (index: number, seed: number) =>
  Math.sin(index * 1.7 + seed) * 0.05 +
  Math.sin(index * 0.43 + seed * 2.3) * 0.04 +
  Math.sin(index * 0.11 + seed * 0.7) * 0.03

const series = (count: number, base: number, growth: number, seed: number) =>
  Array.from({ length: count }, (_, index) => {
    const progress = count === 1 ? 1 : index / (count - 1)
    return Math.round(base * (1 + growth * progress + wobble(index, seed)))
  })

export function revenueSeries(range: RangeId) {
  const { days } = RANGES.find((item) => item.id === range)!
  const values = series(days, 1600, days / 300, days)
  return values.map((value, index) => ({
    label: dayLabel(days - 1 - index),
    value,
  }))
}

export const PLAN_SERIES = ["Free", "Pro", "Team"] as const

export function signupSeries(range: RangeId) {
  const { days, buckets } = RANGES.find((item) => item.id === range)!
  const size = days / buckets
  const free = series(buckets, 38 * size, 0.3, 1)
  const pro = series(buckets, 14 * size, 0.45, 2)
  const team = series(buckets, 5 * size, 0.6, 3)
  return free.map((value, index) => ({
    label: dayLabel(Math.round(days - 1 - index * size)),
    values: [value, pro[index], team[index]],
  }))
}

export const STATS: Record<
  RangeId,
  { label: string; value: string; change: number }[]
> = {
  "7d": [
    { label: "Revenue", value: "$12,480", change: 4.2 },
    { label: "Active users", value: "2,841", change: 1.8 },
    { label: "New signups", value: "418", change: -3.1 },
    { label: "Churn", value: "0.4%", change: -0.1 },
  ],
  "30d": [
    { label: "Revenue", value: "$54,920", change: 12.4 },
    { label: "Active users", value: "3,912", change: 6.3 },
    { label: "New signups", value: "1,734", change: 8.9 },
    { label: "Churn", value: "1.8%", change: -0.4 },
  ],
  "90d": [
    { label: "Revenue", value: "$158,300", change: 21.7 },
    { label: "Active users", value: "5,206", change: 14.2 },
    { label: "New signups", value: "4,980", change: 11.5 },
    { label: "Churn", value: "5.1%", change: 0.6 },
  ],
}

export const PEOPLE = {
  maya: { name: "Maya Chen", email: "maya@acme.dev" },
  leo: { name: "Leo Park", email: "leo@acme.dev" },
  sara: { name: "Sara Okafor", email: "sara@acme.dev" },
  jonas: { name: "Jonas Weber", email: "jonas@acme.dev" },
  ines: { name: "Inês Duarte", email: "ines@acme.dev" },
} as const

export type PersonId = keyof typeof PEOPLE

export const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")

export type Plan = "Free" | "Pro" | "Team"
export type CustomerStatus = "Active" | "Trial" | "Past due"

export const CUSTOMERS: {
  name: string
  domain: string
  plan: Plan
  status: CustomerStatus
  seats: number
  mrr: number
  since: string
}[] = [
  {
    name: "Northbeam",
    domain: "northbeam.io",
    plan: "Team",
    status: "Active",
    seats: 48,
    mrr: 2400,
    since: "Mar 2024",
  },
  {
    name: "Kestrel Labs",
    domain: "kestrel.dev",
    plan: "Team",
    status: "Active",
    seats: 32,
    mrr: 1600,
    since: "Jun 2024",
  },
  {
    name: "Halcyon",
    domain: "halcyon.co",
    plan: "Pro",
    status: "Active",
    seats: 18,
    mrr: 540,
    since: "Jan 2025",
  },
  {
    name: "Quillo",
    domain: "quillo.app",
    plan: "Team",
    status: "Past due",
    seats: 24,
    mrr: 1200,
    since: "Sep 2024",
  },
  {
    name: "Brightpath",
    domain: "brightpath.org",
    plan: "Pro",
    status: "Active",
    seats: 12,
    mrr: 360,
    since: "Apr 2025",
  },
  {
    name: "Mosaic",
    domain: "mosaic.studio",
    plan: "Pro",
    status: "Trial",
    seats: 9,
    mrr: 0,
    since: "Nov 2026",
  },
  {
    name: "Fernwood",
    domain: "fernwood.com",
    plan: "Team",
    status: "Active",
    seats: 61,
    mrr: 3050,
    since: "Nov 2023",
  },
  {
    name: "Lumen Health",
    domain: "lumen.health",
    plan: "Pro",
    status: "Active",
    seats: 15,
    mrr: 450,
    since: "Jul 2025",
  },
  {
    name: "Orbit",
    domain: "orbit.so",
    plan: "Free",
    status: "Active",
    seats: 3,
    mrr: 0,
    since: "Oct 2026",
  },
  {
    name: "Tidewater",
    domain: "tidewater.net",
    plan: "Pro",
    status: "Past due",
    seats: 7,
    mrr: 210,
    since: "Feb 2026",
  },
  {
    name: "Cinder",
    domain: "cinder.ai",
    plan: "Team",
    status: "Trial",
    seats: 20,
    mrr: 0,
    since: "Nov 2026",
  },
  {
    name: "Parcel & Co",
    domain: "parcel.co",
    plan: "Free",
    status: "Active",
    seats: 2,
    mrr: 0,
    since: "Aug 2026",
  },
]

export const STATUSES = [
  { id: "in-progress", label: "In progress" },
  { id: "todo", label: "Todo" },
  { id: "backlog", label: "Backlog" },
  { id: "done", label: "Done" },
] as const

export type IssueStatus = (typeof STATUSES)[number]["id"]

export const PRIORITIES = [
  { id: "urgent", label: "Urgent" },
  { id: "high", label: "High" },
  { id: "medium", label: "Medium" },
  { id: "low", label: "Low" },
  { id: "none", label: "No priority" },
] as const

export type Priority = (typeof PRIORITIES)[number]["id"]

export type Issue = {
  id: string
  title: string
  status: IssueStatus
  priority: Priority
  labels: string[]
  assignee?: PersonId
  date: string
}

export const ISSUES: Issue[] = [
  {
    id: "ENG-214",
    title: "Dashboard filters reset after a refresh",
    status: "in-progress",
    priority: "urgent",
    labels: ["Bug"],
    assignee: "maya",
    date: "Nov 26",
  },
  {
    id: "ENG-211",
    title: "Stream chart data instead of polling",
    status: "in-progress",
    priority: "high",
    labels: ["Performance"],
    assignee: "jonas",
    date: "Nov 24",
  },
  {
    id: "ENG-208",
    title: "Invite flow for workspace admins",
    status: "in-progress",
    priority: "medium",
    labels: ["Feature"],
    assignee: "sara",
    date: "Nov 21",
  },
  {
    id: "ENG-216",
    title: "Export customers as CSV",
    status: "todo",
    priority: "high",
    labels: ["Feature"],
    assignee: "leo",
    date: "Nov 27",
  },
  {
    id: "ENG-213",
    title: "Empty state for the issues board",
    status: "todo",
    priority: "medium",
    labels: ["Design"],
    assignee: "ines",
    date: "Nov 25",
  },
  {
    id: "ENG-210",
    title: "Revenue chart misreads refunds",
    status: "todo",
    priority: "high",
    labels: ["Bug"],
    assignee: "maya",
    date: "Nov 23",
  },
  {
    id: "ENG-205",
    title: "Keyboard shortcuts for issue actions",
    status: "todo",
    priority: "low",
    labels: ["Feature"],
    date: "Nov 18",
  },
  {
    id: "ENG-203",
    title: "Audit log for plan changes",
    status: "backlog",
    priority: "medium",
    labels: ["Security"],
    date: "Nov 14",
  },
  {
    id: "ENG-199",
    title: "Dark mode for emailed reports",
    status: "backlog",
    priority: "low",
    labels: ["Design"],
    assignee: "ines",
    date: "Nov 10",
  },
  {
    id: "ENG-196",
    title: "Retry failed webhook deliveries",
    status: "backlog",
    priority: "none",
    labels: ["Infra"],
    date: "Nov 6",
  },
  {
    id: "ENG-191",
    title: "Cache tenant settings at the edge",
    status: "backlog",
    priority: "low",
    labels: ["Performance", "Infra"],
    date: "Nov 2",
  },
  {
    id: "ENG-207",
    title: "Sign-in loops on expired sessions",
    status: "done",
    priority: "urgent",
    labels: ["Bug"],
    assignee: "leo",
    date: "Nov 20",
  },
  {
    id: "ENG-202",
    title: "Seats column in the customers table",
    status: "done",
    priority: "medium",
    labels: ["Feature"],
    assignee: "sara",
    date: "Nov 15",
  },
  {
    id: "ENG-198",
    title: "Move charts to the new tokens",
    status: "done",
    priority: "low",
    labels: ["Design"],
    assignee: "jonas",
    date: "Nov 9",
  },
]
