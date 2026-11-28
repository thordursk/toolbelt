"use client"

import { IconPlaceholder } from "@/components/icon-placeholder"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

import { initials } from "./data"

export const ICONS = {
  overview: (
    <IconPlaceholder
      lucide="LayoutDashboardIcon"
      tabler="IconLayoutDashboard"
      hugeicons="DashboardSquare01Icon"
      phosphor="SquaresFourIcon"
      remixicon="RiDashboardLine"
    />
  ),
  issues: (
    <IconPlaceholder
      lucide="CircleDotIcon"
      tabler="IconCircleDot"
      hugeicons="Target02Icon"
      phosphor="TargetIcon"
      remixicon="RiFocus3Line"
    />
  ),
  customers: (
    <IconPlaceholder
      lucide="UsersIcon"
      tabler="IconUsers"
      hugeicons="UserGroupIcon"
      phosphor="UsersIcon"
      remixicon="RiTeamLine"
    />
  ),
  settings: (
    <IconPlaceholder
      lucide="SettingsIcon"
      tabler="IconSettings"
      hugeicons="Settings01Icon"
      phosphor="GearIcon"
      remixicon="RiSettings3Line"
    />
  ),
  inbox: (
    <IconPlaceholder
      lucide="InboxIcon"
      tabler="IconInbox"
      hugeicons="InboxIcon"
      phosphor="TrayIcon"
      remixicon="RiInboxLine"
    />
  ),
  me: (
    <IconPlaceholder
      lucide="CircleUserIcon"
      tabler="IconUserCircle"
      hugeicons="UserCircleIcon"
      phosphor="UserCircleIcon"
      remixicon="RiUserLine"
    />
  ),
  reports: (
    <IconPlaceholder
      lucide="BarChart3Icon"
      tabler="IconChartBar"
      hugeicons="ChartBarLineIcon"
      phosphor="ChartBarIcon"
      remixicon="RiBarChartLine"
    />
  ),
  billing: (
    <IconPlaceholder
      lucide="CreditCardIcon"
      tabler="IconCreditCard"
      hugeicons="CreditCardIcon"
      phosphor="CreditCardIcon"
      remixicon="RiBankCardLine"
    />
  ),
  help: (
    <IconPlaceholder
      lucide="CircleHelpIcon"
      tabler="IconHelpCircle"
      hugeicons="HelpCircleIcon"
      phosphor="QuestionIcon"
      remixicon="RiQuestionLine"
    />
  ),
  search: (
    <IconPlaceholder
      lucide="SearchIcon"
      tabler="IconSearch"
      hugeicons="Search01Icon"
      phosphor="MagnifyingGlassIcon"
      remixicon="RiSearchLine"
    />
  ),
  bell: (
    <IconPlaceholder
      lucide="BellIcon"
      tabler="IconBell"
      hugeicons="Notification03Icon"
      phosphor="BellIcon"
      remixicon="RiNotificationLine"
    />
  ),
  menu: (
    <IconPlaceholder
      lucide="MenuIcon"
      tabler="IconMenu2"
      hugeicons="Menu01Icon"
      phosphor="ListIcon"
      remixicon="RiMenuLine"
    />
  ),
  up: (
    <IconPlaceholder
      lucide="TrendingUpIcon"
      tabler="IconTrendingUp"
      hugeicons="ChartIncreaseIcon"
      phosphor="TrendUpIcon"
      remixicon="RiArrowRightUpLine"
    />
  ),
  down: (
    <IconPlaceholder
      lucide="TrendingDownIcon"
      tabler="IconTrendingDown"
      hugeicons="ChartDecreaseIcon"
      phosphor="TrendDownIcon"
      remixicon="RiArrowRightDownLine"
    />
  ),
  chevron: (
    <IconPlaceholder
      lucide="ChevronRightIcon"
      tabler="IconChevronRight"
      hugeicons="ArrowRight01Icon"
      phosphor="CaretRightIcon"
      remixicon="RiArrowRightSLine"
    />
  ),
  arrow: (
    <IconPlaceholder
      lucide="ArrowRightIcon"
      tabler="IconArrowRight"
      hugeicons="ArrowRight02Icon"
      phosphor="ArrowRightIcon"
      remixicon="RiArrowRightLine"
    />
  ),
}

export function Toolbar({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-wrap items-center gap-2">{children}</div>
}

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: readonly { id: T; label: string }[]
  onChange: (value: T) => void
}) {
  return (
    <ToggleGroup
      aria-label={label}
      variant="outline"
      size="sm"
      spacing={0}
      value={[value]}
      onValueChange={([next]) => next && onChange(next as T)}
    >
      {options.map((option) => (
        <ToggleGroupItem key={option.id} value={option.id}>
          {option.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}

export function Person({ name, size = "sm" }: { name?: string; size?: "sm" }) {
  if (!name) {
    return (
      <span
        aria-label="Unassigned"
        className="size-6 shrink-0 rounded-full border border-dashed border-muted-foreground/40"
      />
    )
  }
  return (
    <Avatar size={size} aria-label={name}>
      <AvatarFallback className="text-[10px] font-medium">
        {initials(name)}
      </AvatarFallback>
    </Avatar>
  )
}

export function Table({
  head,
  compact,
  children,
}: {
  head: { label: string; align?: "right"; className?: string }[]
  compact: boolean
  children: React.ReactNode
}) {
  return (
    <div className="overflow-x-auto">
      <table
        data-compact={compact || undefined}
        className="group/table w-full text-sm"
      >
        <thead>
          <tr className="border-b text-xs text-muted-foreground">
            {head.map((column) => (
              <th
                key={column.label}
                className={cn(
                  "h-9 px-4 text-left font-medium whitespace-nowrap first:pl-6 last:pr-6",
                  column.align === "right" && "text-right",
                  column.className
                )}
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="[&_td]:h-14 [&_td]:px-4 [&_td]:whitespace-nowrap group-data-compact/table:[&_td]:h-10 [&_td:first-child]:pl-6 [&_td:last-child]:pr-6 [&_tr]:border-b [&_tr]:transition-colors [&_tr:hover]:bg-muted/40 [&_tr:last-child]:border-0">
          {children}
        </tbody>
      </table>
    </div>
  )
}
