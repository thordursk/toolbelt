import { IconPlaceholder } from "@/components/icon-placeholder"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"

// A made-up SaaS landing page to try the toolbelt against: a sticky header,
// responsive sections, long enough to scroll, with the usual parts of one

const NAV = ["Product", "Features", "Pricing", "Customers", "Docs"]

const LOGOS = [
  "Northbeam",
  "Quillo",
  "Brightpath",
  "Kestrel",
  "Halcyon",
  "Mosaic",
]

const FEATURES = [
  {
    icon: (
      <IconPlaceholder
        lucide="BarChart3Icon"
        tabler="IconChartBar"
        hugeicons="ChartBarLineIcon"
        phosphor="ChartBarIcon"
        remixicon="RiBarChartLine"
      />
    ),
    title: "Live dashboards",
    description: "Every metric that matters, updated the second it changes.",
  },
  {
    icon: (
      <IconPlaceholder
        lucide="BellIcon"
        tabler="IconBell"
        hugeicons="Notification03Icon"
        phosphor="BellIcon"
        remixicon="RiNotificationLine"
      />
    ),
    title: "Smart alerts",
    description: "Get told when something drifts, not every time it twitches.",
  },
  {
    icon: (
      <IconPlaceholder
        lucide="UsersIcon"
        tabler="IconUsers"
        hugeicons="UserGroupIcon"
        phosphor="UsersIcon"
        remixicon="RiTeamLine"
      />
    ),
    title: "Built for teams",
    description: "Share views, leave notes and hand off without a meeting.",
  },
  {
    icon: (
      <IconPlaceholder
        lucide="PlugIcon"
        tabler="IconPlug"
        hugeicons="Plug01Icon"
        phosphor="PlugIcon"
        remixicon="RiPlugLine"
      />
    ),
    title: "Fifty integrations",
    description: "Connect your warehouse, CRM and billing in a few clicks.",
  },
  {
    icon: (
      <IconPlaceholder
        lucide="LockIcon"
        tabler="IconLock"
        hugeicons="SquareLock02Icon"
        phosphor="LockIcon"
        remixicon="RiLockLine"
      />
    ),
    title: "Secure by default",
    description: "SSO, audit logs and fine-grained roles on every plan.",
  },
  {
    icon: (
      <IconPlaceholder
        lucide="GaugeIcon"
        tabler="IconGauge"
        hugeicons="DashboardSpeed01Icon"
        phosphor="GaugeIcon"
        remixicon="RiDashboard3Line"
      />
    ),
    title: "Fast at any size",
    description:
      "Queries that stay quick from your first event to your billionth.",
  },
]

const STATS = [
  { value: "12k+", label: "Teams" },
  { value: "4.2B", label: "Events a day" },
  { value: "99.99%", label: "Uptime" },
  { value: "38 ms", label: "Median query" },
]

const PLANS = [
  {
    name: "Starter",
    price: "$0",
    description: "For side projects and trying things out.",
    features: ["1 workspace", "3 dashboards", "7-day history"],
    cta: "Start free",
  },
  {
    name: "Team",
    price: "$49",
    description: "For growing teams that ship every day.",
    features: ["Unlimited dashboards", "Smart alerts", "1-year history", "SSO"],
    cta: "Start a trial",
    featured: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    description: "For organisations with more to keep track of.",
    features: ["Everything in Team", "Audit logs", "Dedicated support"],
    cta: "Talk to sales",
  },
]

const TESTIMONIALS = [
  {
    quote:
      "We replaced three tools with Acme and our Monday reviews got shorter.",
    name: "Priya Raman",
    role: "Head of Growth, Northbeam",
  },
  {
    quote: "The alerts are the first ones our on-call team doesn't mute.",
    name: "Tomás Ortega",
    role: "Staff Engineer, Kestrel",
  },
  {
    quote: "Setup took an afternoon. The dashboards took care of the rest.",
    name: "Ada Lindqvist",
    role: "COO, Halcyon",
  },
]

const FAQ = [
  {
    question: "Is there a free plan?",
    answer: "Yes. Starter is free forever, with no card needed.",
  },
  {
    question: "Can I bring my own data warehouse?",
    answer:
      "Acme reads from Snowflake, BigQuery, Postgres and more, without copying your data.",
  },
  {
    question: "How does billing work?",
    answer: "Monthly or yearly, per workspace. Change or cancel any time.",
  },
  {
    question: "Do you offer SSO?",
    answer: "SAML and OIDC single sign-on come with every paid plan.",
  },
]

const FOOTER = [
  { title: "Product", links: ["Features", "Pricing", "Changelog", "Status"] },
  { title: "Company", links: ["About", "Customers", "Careers", "Contact"] },
  { title: "Resources", links: ["Docs", "Guides", "API", "Community"] },
]

const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")

function Logo() {
  return (
    <a href="#" className="flex items-center gap-2 font-semibold">
      <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
        <IconPlaceholder
          lucide="SparklesIcon"
          tabler="IconSparkles"
          hugeicons="SparklesIcon"
          phosphor="SparkleIcon"
          remixicon="RiSparklingLine"
          className="size-4"
        />
      </span>
      Acme
    </a>
  )
}

function Header() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-6">
        <Logo />
        <nav className="hidden items-center gap-5 text-sm text-muted-foreground md:flex">
          {NAV.map((item) => (
            <a key={item} href="#" className="hover:text-foreground">
              {item}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="ghost" size="sm" className="hidden sm:inline-flex">
            Sign in
          </Button>
          <Button size="sm">Get started</Button>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Menu"
                  className="md:hidden"
                />
              }
            >
              <IconPlaceholder
                lucide="MenuIcon"
                tabler="IconMenu2"
                hugeicons="Menu01Icon"
                phosphor="ListIcon"
                remixicon="RiMenuLine"
              />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuGroup>
                {NAV.map((item) => (
                  <DropdownMenuItem key={item}>{item}</DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}

/** A dashboard drawn from cards and bars, standing in for a product shot */
function ProductShot() {
  const bars = [40, 65, 45, 80, 55, 90, 70, 95, 60, 85, 75, 100]
  return (
    <Card className="mx-auto w-full max-w-4xl shadow-xl">
      <CardHeader>
        <CardTitle>Revenue</CardTitle>
        <CardDescription>Last 12 months</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {STATS.map((stat) => (
            <div key={stat.label} className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground">
                {stat.label}
              </span>
              <span className="text-lg font-semibold">{stat.value}</span>
            </div>
          ))}
        </div>
        {/* The months in the second chart colour, this one in the first */}
        <div className="flex h-40 items-end gap-2">
          {bars.map((height, index) => (
            <div
              key={index}
              className={cn(
                "flex-1 rounded-t-sm",
                index === bars.length - 1 ? "bg-chart-1" : "bg-chart-2"
              )}
              style={{ height: `${height}%` }}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

function Hero() {
  return (
    <section className="mx-auto flex max-w-6xl flex-col items-center gap-8 px-6 pt-16 pb-12 text-center md:pt-24">
      <Badge variant="secondary">
        New: smart alerts{" "}
        <IconPlaceholder
          lucide="ArrowRightIcon"
          tabler="IconArrowRight"
          hugeicons="ArrowRight02Icon"
          phosphor="ArrowRightIcon"
          remixicon="RiArrowRightLine"
          data-icon="inline-end"
        />
      </Badge>
      <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
        Know what your product is doing, as it happens
      </h1>
      <p className="max-w-2xl text-lg text-balance text-muted-foreground">
        Acme turns your events into live dashboards and alerts your whole team
        can read, without a data team in the middle.
      </p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button size="lg">
          Start for free{" "}
          <IconPlaceholder
            lucide="ArrowRightIcon"
            tabler="IconArrowRight"
            hugeicons="ArrowRight02Icon"
            phosphor="ArrowRightIcon"
            remixicon="RiArrowRightLine"
            data-icon="inline-end"
          />
        </Button>
        <Button size="lg" variant="outline">
          Book a demo
        </Button>
      </div>
      <ProductShot />
    </section>
  )
}

function Logos() {
  return (
    <section className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-6 py-12">
      <p className="text-sm text-muted-foreground">
        Trusted by teams at fast-growing companies
      </p>
      <div className="grid w-full grid-cols-2 gap-6 text-center text-lg font-semibold text-muted-foreground sm:grid-cols-3 lg:grid-cols-6">
        {LOGOS.map((logo) => (
          <span key={logo}>{logo}</span>
        ))}
      </div>
    </section>
  )
}

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string
  title: string
  description: string
}) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center gap-3 text-center">
      <Badge variant="outline">{eyebrow}</Badge>
      <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
        {title}
      </h2>
      <p className="text-balance text-muted-foreground">{description}</p>
    </div>
  )
}

function Features() {
  return (
    <section className="mx-auto flex max-w-6xl flex-col gap-12 px-6 py-20">
      <SectionHeading
        eyebrow="Features"
        title="Everything you need to see clearly"
        description="From the first event to the board meeting, Acme keeps everyone looking at the same numbers."
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feature) => (
          <Card key={feature.title}>
            <CardHeader>
              <span className="mb-2 flex size-9 items-center justify-center rounded-lg bg-muted [&_svg]:size-4">
                {feature.icon}
              </span>
              <CardTitle>{feature.title}</CardTitle>
              <CardDescription>{feature.description}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>
    </section>
  )
}

function Pricing() {
  return (
    <section className="border-y bg-muted/40">
      <div className="mx-auto flex max-w-6xl flex-col gap-12 px-6 py-20">
        <SectionHeading
          eyebrow="Pricing"
          title="Simple plans that grow with you"
          description="Start free, upgrade when your team needs more. No surprises on the invoice."
        />
        <div className="grid gap-4 md:grid-cols-3">
          {PLANS.map((plan) => (
            <Card
              key={plan.name}
              className={plan.featured ? "ring-2 ring-primary" : undefined}
            >
              <CardHeader>
                <div className="flex items-center gap-2">
                  <CardTitle>{plan.name}</CardTitle>
                  {plan.featured && <Badge>Popular</Badge>}
                </div>
                <CardDescription>{plan.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col gap-4">
                <p className="text-3xl font-semibold">
                  {plan.price}
                  {plan.price.startsWith("$") && (
                    <span className="text-sm font-normal text-muted-foreground">
                      {" "}
                      / month
                    </span>
                  )}
                </p>
                <ul className="flex flex-col gap-2 text-sm">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2">
                      <IconPlaceholder
                        lucide="CheckIcon"
                        tabler="IconCheck"
                        hugeicons="Tick02Icon"
                        phosphor="CheckIcon"
                        remixicon="RiCheckLine"
                        className="size-4 text-primary"
                      />
                      {feature}
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter className="border-t pt-4">
                <Button
                  className="w-full"
                  variant={plan.featured ? "default" : "outline"}
                >
                  {plan.cta}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

function Testimonials() {
  return (
    <section className="mx-auto flex max-w-6xl flex-col gap-12 px-6 py-20">
      <SectionHeading
        eyebrow="Customers"
        title="Teams that stopped guessing"
        description="Here's what a few of them say about working with Acme every day."
      />
      <div className="grid gap-4 md:grid-cols-3">
        {TESTIMONIALS.map((testimonial) => (
          <Card key={testimonial.name}>
            <CardContent>
              <blockquote className="text-pretty">
                “{testimonial.quote}”
              </blockquote>
            </CardContent>
            <CardFooter className="gap-3">
              <Avatar>
                <AvatarFallback>{initials(testimonial.name)}</AvatarFallback>
              </Avatar>
              <div className="flex flex-col">
                <span className="text-sm font-medium">{testimonial.name}</span>
                <span className="text-xs text-muted-foreground">
                  {testimonial.role}
                </span>
              </div>
            </CardFooter>
          </Card>
        ))}
      </div>
    </section>
  )
}

function Faq() {
  return (
    <section className="mx-auto flex max-w-3xl flex-col gap-12 px-6 py-20">
      <SectionHeading
        eyebrow="FAQ"
        title="Questions, answered"
        description="Can't find what you're looking for? Our team replies within a day."
      />
      <Accordion>
        {FAQ.map((item) => (
          <AccordionItem key={item.question} value={item.question}>
            <AccordionTrigger>{item.question}</AccordionTrigger>
            <AccordionContent>{item.answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  )
}

function CallToAction() {
  return (
    <section className="mx-auto max-w-6xl px-6 pb-20">
      <div className="flex flex-col items-center gap-6 rounded-xl bg-primary px-6 py-12 text-center text-primary-foreground">
        <h2 className="text-3xl font-semibold tracking-tight text-balance">
          See your product clearly, starting today
        </h2>
        <p className="max-w-xl text-balance opacity-80">
          Set up in an afternoon. Free until your team outgrows it.
        </p>
        <Button size="lg" variant="secondary">
          Get started{" "}
          <IconPlaceholder
            lucide="ArrowRightIcon"
            tabler="IconArrowRight"
            hugeicons="ArrowRight02Icon"
            phosphor="ArrowRightIcon"
            remixicon="RiArrowRightLine"
            data-icon="inline-end"
          />
        </Button>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="border-t">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-3">
          <Logo />
          <p className="text-sm text-muted-foreground">
            Live product analytics for teams that ship.
          </p>
        </div>
        {FOOTER.map((column) => (
          <div key={column.title} className="flex flex-col gap-3">
            <span className="text-sm font-medium">{column.title}</span>
            <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
              {column.links.map((link) => (
                <li key={link}>
                  <a href="#" className="hover:text-foreground">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <Separator />
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-6 text-xs text-muted-foreground sm:flex-row sm:justify-between">
        <span>© 2026 Acme, Inc. A made-up company.</span>
        <span>Privacy · Terms</span>
      </div>
    </footer>
  )
}

export function Landing() {
  return (
    <>
      <Header />
      {/* Marks the demo app, whose colours demo.css sets while it's here */}
      <main data-demo-app="">
        <Hero />
        <Logos />
        <Features />
        <Pricing />
        <Testimonials />
        <Faq />
        <CallToAction />
      </main>
      <Footer />
    </>
  )
}
