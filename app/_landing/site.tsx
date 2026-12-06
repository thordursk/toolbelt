import * as React from "react"
import {
  ActivityIcon,
  CameraIcon,
  MonitorSmartphoneIcon,
  SwatchBookIcon,
} from "lucide-react"

import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import registry from "@/registry.json"

export const REGISTRY_URL = `${registry.homepage}/r/{name}.json`

const TOOL_ICONS: Record<string, React.ReactNode> = {
  viewport: <MonitorSmartphoneIcon />,
  "design-tokens": <SwatchBookIcon />,
  performance: <ActivityIcon />,
  screenshot: <CameraIcon />,
}

const TOOL_TAGLINES: Record<string, string> = {
  performance:
    "Catch jank, slow renders and layout shifts while you build, not after you ship",
  viewport:
    "See your app at every screen size without resizing the window or leaving the page",
  screenshot:
    "Grab a clean shot of any page or component for a pull request, issue or review",
  "design-tokens":
    "Keep the UI on your design system by seeing which tokens it really uses",
}

export const BUILT_IN_TOOLS = [
  "performance",
  "viewport",
  "screenshot",
  "design-tokens",
]
  .map((name) => registry.items.find((item) => item.name === name))
  .filter((item) => item !== undefined)
  .map((item) => ({
    name: item.name,
    title: item.title.replace(/ tool$/, ""),
    description: TOOL_TAGLINES[item.name] ?? item.description,
    icon: TOOL_ICONS[item.name],
  }))

export function Logo({ className }: { className?: string }) {
  const id = React.useId()
  return (
    <svg
      viewBox="0 0 128 128"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={`${id}rim`} x2=".35" y2="1">
          <stop stopColor="#fff" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".5" />
          <stop offset="1" stopColor="#fff" stopOpacity=".28" />
        </linearGradient>
        <linearGradient id={`${id}glass`} x2="0" y2="1">
          <stop stopColor="#fff" stopOpacity=".11" />
          <stop offset="1" stopColor="#fff" stopOpacity=".03" />
        </linearGradient>
        <linearGradient id={`${id}bar`} x2="0" y2="1">
          <stop stopColor="#3a3a3a" />
          <stop offset="1" stopColor="#1a1a1a" />
        </linearGradient>
        <linearGradient id={`${id}barRim`} x2="0" y2="1">
          <stop stopColor="#fff" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".45" />
          <stop offset="1" stopColor="#fff" stopOpacity=".5" />
        </linearGradient>
        <linearGradient id={`${id}sheen`} x2="0" y2="1">
          <stop stopColor="#fff" stopOpacity=".22" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".03" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <filter id={`${id}shadow`} x="-30%" y="-80%" width="160%" height="300%">
          <feDropShadow dy="4" stdDeviation="4" floodOpacity=".95" />
        </filter>
        <clipPath id={`${id}clip`}>
          <rect x="22" y="68" width="84" height="32" rx="16" />
        </clipPath>
      </defs>
      <rect x="8" y="10" width="112" height="108" rx="28" fill="#0c0c0c" />
      <rect
        x="8"
        y="10"
        width="112"
        height="108"
        rx="28"
        fill={`url(#${id}glass)`}
      />
      <rect
        x="11.5"
        y="13.5"
        width="105"
        height="101"
        rx="24.5"
        stroke={`url(#${id}rim)`}
        strokeWidth="7"
      />
      <rect
        x="22"
        y="68"
        width="84"
        height="32"
        rx="16"
        fill={`url(#${id}bar)`}
        filter={`url(#${id}shadow)`}
      />
      <rect
        x="22"
        y="68"
        width="84"
        height="17.6"
        fill={`url(#${id}sheen)`}
        clipPath={`url(#${id}clip)`}
      />
      <rect
        x="23.75"
        y="69.75"
        width="80.5"
        height="28.5"
        rx="14.25"
        stroke={`url(#${id}barRim)`}
        strokeWidth="3.5"
      />
      <circle cx="41" cy="84" r="5.6" fill="#fafafa" />
      <circle cx="58.36" cy="84" r="5.6" fill="#fafafa" />
    </svg>
  )
}

export function Container({
  className = "",
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      className={`mx-auto w-full max-w-5xl px-4 sm:px-6 ${className}`}
      {...props}
    />
  )
}

export function SectionHeading({
  title,
  center = false,
  children,
}: {
  title: React.ReactNode
  center?: boolean
  children?: React.ReactNode
}) {
  return (
    <div
      className={cn(
        "flex max-w-2xl flex-col gap-4",
        center && "mx-auto items-center text-center"
      )}
    >
      <h2 className="text-2xl leading-tight font-semibold tracking-tight text-balance sm:text-3xl">
        {title}
      </h2>
      {children && (
        <p className="text-base text-pretty text-muted-foreground sm:text-lg">
          {children}
        </p>
      )}
    </div>
  )
}

export function PageSection({
  id,
  title,
  lede,
  children,
}: {
  id: string
  title: React.ReactNode
  lede?: React.ReactNode
  children?: React.ReactNode
}) {
  return (
    <section id={id} className="flex scroll-mt-20 flex-col gap-8">
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
          <span aria-hidden="true" className="h-px flex-1 bg-border" />
        </div>
        {lede && <p className="text-pretty text-muted-foreground">{lede}</p>}
      </div>
      {children}
    </section>
  )
}

export function ItemList({
  items,
  titleClassName = "sm:w-40",
}: {
  items: {
    key: string
    title: React.ReactNode
    description: React.ReactNode
    icon?: React.ReactNode
    action?: React.ReactNode
  }[]
  titleClassName?: string
}) {
  return (
    <ul className="flex flex-col divide-y">
      {items.map((item) => (
        <li
          key={item.key}
          className="flex items-start gap-3 py-3 text-sm first:pt-0 last:pb-0"
        >
          {item.icon && (
            <span className="mt-0.5 text-muted-foreground [&>svg]:size-4">
              {item.icon}
            </span>
          )}
          <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:gap-4">
            <span className={cn("shrink-0 font-medium", titleClassName)}>
              {item.title}
            </span>
            <span className="text-pretty text-muted-foreground">
              {item.description}
            </span>
          </div>
          {item.action && (
            <span className="-my-1 self-center">{item.action}</span>
          )}
        </li>
      ))}
    </ul>
  )
}

export function QuietLink({
  href,
  className,
  children,
}: {
  href: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <Link
      href={href}
      className={buttonVariants({
        variant: "ghost",
        size: "sm",
        className: cn(
          "group -ml-2.5 self-start text-muted-foreground",
          className
        ),
      })}
    >
      {children}
      <ArrowRightIcon className="transition-transform group-hover:translate-x-0.5" />
    </Link>
  )
}
