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

/** Where the registry's items are served, as components.json names them */
export const REGISTRY_URL = `${registry.homepage}/r/{name}.json`

/** The items every install adds: the bar and its settings */
export const BASE_ITEMS = ["toolbelt", "toolbelt-settings"]

const TOOL_ICONS: Record<string, React.ReactNode> = {
  viewport: <MonitorSmartphoneIcon />,
  "design-tokens": <SwatchBookIcon />,
  performance: <ActivityIcon />,
  screenshot: <CameraIcon />,
}

/** A line each for the page; the registry's descriptions are for installing */
const TOOL_TAGLINES: Record<string, string> = {
  performance: "FPS, React commits and Web Vitals, live",
  viewport: "Any device size, with real media queries",
  screenshot: "A PNG of the screen, the page or one element",
  "design-tokens": "Every colour token, and the ones any element uses",
}

/** The built-in tools, from the registry, in the order the bar shows them */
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

/** The toolbelt's mark: a page with a bar along its bottom edge */
export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="2.75"
        y="3.75"
        width="18.5"
        height="16.5"
        rx="4"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <rect x="2" y="14.5" width="20" height="6.5" rx="3" fill="currentColor" />
      <circle cx="6.5" cy="17.75" r="1" className="fill-background" />
      <circle cx="9.5" cy="17.75" r="1" className="fill-background" />
    </svg>
  )
}

/** A section's container, so every section lines up */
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

/** A section's heading and lede, at the start or centred */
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

/**
 * A section as the docs and landing pages set them: its title with a rule
 * running on from it, a muted lede, then its content
 */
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

/**
 * A plain list, its rows parted by hairlines: an optional muted icon, a
 * title, its description beside it (under it on phones), and an optional
 * action at the end
 */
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
  /** The title column's width, so the descriptions line up */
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

/**
 * A quiet link to another page: a muted ghost button with an arrow, pulled
 * left so its text lines up with the content above it
 */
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

/** The built-in tools as a list, and a way to try them */
export function BuiltInToolList() {
  return (
    <>
      <ItemList
        titleClassName="sm:w-32"
        items={BUILT_IN_TOOLS.map((tool) => ({
          key: tool.name,
          icon: tool.icon,
          title: tool.title,
          description: tool.description,
        }))}
      />
      <QuietLink href="/demo">Try them in the live demo</QuietLink>
    </>
  )
}
