import type { Metadata } from "next"
import Image, { type StaticImageData } from "next/image"
import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"

import { cn } from "@/lib/utils"

import { BarParts } from "../_landing/bar-parts"
import { CodeBlock } from "../_landing/code-block"
import { DevtoolsCompare } from "../_landing/devtools"
import { Footer } from "../_landing/footer"
import { SiteHeader } from "../_landing/hero"
import screenshotDark from "../_landing/images/screenshot-dark.png"
import screenshotLight from "../_landing/images/screenshot-light.png"
import viewportDark from "../_landing/images/viewport-dark.png"
import viewportLight from "../_landing/images/viewport-light.png"
import { CopyPromptButton } from "../_landing/prompt-card"
import { SETUP_PROMPT } from "../_landing/setup-prompt"
import { Container } from "../_landing/site"
import { KeptFigure } from "./kept"
import { StatesFigure } from "./states"

export const metadata: Metadata = {
  title: "Why toolbelt",
  description:
    "Agents write the code, but you still have to check it. Why the small tools you build for reviewing your app are worth keeping, in one bar, for the whole team.",
}

const ROLES_TOOL = `import { UserRoundIcon } from "lucide-react"

import { ToolbeltTool } from "@/components/toolbelt/toolbelt"
import { usePersistedState } from "@/components/toolbelt/hooks/use-persisted-state"

const ROLES = ["Admin", "Member", "Guest"]

export function RolesTool() {
  const [role, setRole] = usePersistedState("dev:role", "Admin")

  return (
    <ToolbeltTool id="roles" label="Roles" icon={<UserRoundIcon />}>
      {ROLES.map((name) => (
        <button key={name} onClick={() => setRole(name)}>
          {name} {name === role && "✓"}
        </button>
      ))}
    </ToolbeltTool>
  )
}`

const REVIEW = [
  "Your agent finishes a feature and opens a pull request.",
  "You run the app. The bar sits at the bottom of the page.",
  "You switch to a guest, turn on the new flag and fake an empty list.",
  "You check it at phone size with Viewport.",
  "Something looks off, so you take a screenshot and paste it into the pull request, or straight back to your agent.",
]

const DENSITY = 2

function Shot({
  light,
  dark,
  alt,
  caption,
}: {
  light: StaticImageData
  dark: StaticImageData
  alt: string
  caption: string
}) {
  return (
    <figure className="flex flex-col gap-3">
      <div className="flex h-56 items-center justify-center overflow-hidden rounded-xl border bg-background dot-grid p-4">
        {(["light", "dark"] as const).map((mode) => (
          <Image
            key={mode}
            src={mode === "light" ? light : dark}
            alt={alt}
            width={light.width / DENSITY}
            height={light.height / DENSITY}
            className={cn(
              "h-auto max-h-full w-auto max-w-full",
              mode === "light" ? "dark:hidden" : "hidden dark:block"
            )}
          />
        ))}
      </div>
      <figcaption className="text-center text-sm text-muted-foreground">
        {caption}
      </figcaption>
    </figure>
  )
}

function Wide({ children }: { children: React.ReactNode }) {
  return <div className="my-4 lg:-mx-16">{children}</div>
}

function H2({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mt-8 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
      {children}
    </h2>
  )
}

export default function WhyPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <Container className="pt-12 sm:pt-20">
          <article className="mx-auto flex max-w-2xl flex-col gap-5 text-base leading-7 text-pretty text-foreground/80 sm:text-[1.0625rem] sm:leading-8">
            <header className="mb-4 flex flex-col gap-4">
              <span className="text-sm font-medium text-muted-foreground">
                Why toolbelt
              </span>
              <h1 className="text-3xl leading-tight font-semibold tracking-tight text-balance text-foreground sm:text-5xl">
                Agents write the code. You still have to check it.
              </h1>
            </header>

            <p>
              Coding agents like Claude Code, Cursor and Codex can build a
              feature in a few minutes. That&apos;s great. But an agent
              can&apos;t tell you if the feature feels right. It doesn&apos;t
              see the screen the way your users do.
            </p>
            <p>
              So someone still has to open the app and look. Does it work? Does
              it look right? What happens when something goes wrong? That
              someone is you. And because agents write code faster than people,
              there&apos;s more to look at than ever.
            </p>

            <H2>One feature, many states</H2>
            <p>
              A screen is never just one screen. A list can be empty, loading,
              full or broken. The person looking at it might be an admin or a
              guest, on a laptop or on a phone.
            </p>
            <Wide>
              <StatesFigure />
            </Wide>
            <p>
              To review a change properly, you need to see it in the states that
              matter. Getting there by hand is slow. You edit the database, sign
              out and back in as someone else, turn off the wifi to see the
              error, and drag the window small to check the phone layout. Then
              you do it all again for the next change.
            </p>

            <H2>So you build a quick tool</H2>
            <p>
              The fix is usually a small tool made for your app. A button that
              switches your role. A toggle that fakes an empty list. A panel
              that flips your feature flags.
            </p>
            <p>
              With an agent, a tool like that takes a minute to make. You ask
              for it, and there it is.
            </p>
            <p>
              Then the work gets merged and the tool gets thrown away. Or it
              sits on a branch nobody remembers. Next week a teammate needs the
              same thing and builds it again. So does your agent.
            </p>
            <Wide>
              <KeptFigure />
            </Wide>

            <H2>Keep your tools in one place</H2>
            <p>
              toolbelt is a small bar at the edge of your app. It only shows up
              while you develop, never for your users.
            </p>
            <Wide>
              <BarParts glow />
            </Wide>
            <p>
              Every tool lives in the bar: the ones you build for your app, the
              ones that come with toolbelt, and devtools you already use, like
              TanStack Query or React Scan. Each one is a button that opens a
              small window. The window remembers where you left it and what you
              picked.
            </p>
            <p>
              Without it, every devtool puts its own button in its own corner,
              and they pile up on top of your app. Here&apos;s the same page
              both ways.
            </p>
            <Wide>
              <DevtoolsCompare />
            </Wide>

            <H2>Tools made for your app</H2>
            <p>
              Devtools from npm are useful, but they don&apos;t know your
              product. They don&apos;t know your roles, your plans, your feature
              flags or your API. The tools that save the most time are the ones
              made for your app.
            </p>
            <p>
              In toolbelt, a tool is an id, a label, an icon and whatever you
              want to show. This is a whole one:
            </p>
            <CodeBlock
              code={ROLES_TOOL}
              language="tsx"
              title="roles-tool.tsx"
              className="my-2"
            />
            <p>
              You don&apos;t have to write it yourself. Ask your agent for
              &ldquo;a toolbelt tool that switches between our roles&rdquo; and
              it builds one that fits your app.
            </p>

            <H2>Built once, used by everyone</H2>
            <p>
              Because the tools live in your repo, they get reviewed like any
              other code. Anyone on the team can open them. A new teammate finds
              them on day one. Your agent can read them too, so it can use them,
              fix them, or build the next one the same way.
            </p>

            <H2>What a review looks like</H2>
            <ol className="flex list-decimal flex-col gap-2 pl-5 marker:text-muted-foreground">
              {REVIEW.map((step) => (
                <li key={step} className="pl-1">
                  {step}
                </li>
              ))}
            </ol>
            <Wide>
              <div className="grid gap-6 sm:grid-cols-2">
                <Shot
                  light={viewportLight}
                  dark={viewportDark}
                  alt="The Viewport tool"
                  caption="Viewport shows your app at any size."
                />
                <Shot
                  light={screenshotLight}
                  dark={screenshotDark}
                  alt="The Screenshot tool"
                  caption="Screenshot grabs the page without the bar."
                />
              </div>
            </Wide>
            <p>Every step is a click, not a detour.</p>

            <H2>It&apos;s your code</H2>
            <p>
              toolbelt installs with shadcn, so the code lands in your project,
              not hidden in node_modules. You can read every line, change what
              you don&apos;t like and delete what you don&apos;t need. It only
              renders in development, so it never ships to your users.
            </p>

            <aside className="mt-10 flex flex-col gap-5 rounded-2xl border bg-card/60 p-6 sm:p-8">
              <div className="flex flex-col gap-2">
                <h2 className="text-xl font-semibold tracking-tight text-foreground">
                  Try it in your app
                </h2>
                <p className="text-muted-foreground">
                  Paste one prompt into your agent. It asks which tools you
                  want, sets up the bar and suggests tools for your app.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                <CopyPromptButton
                  text={SETUP_PROMPT}
                  label="Copy setup prompt"
                  size="lg"
                  className="h-10 rounded-full px-5 has-data-[icon=inline-start]:pl-4"
                />
                <Link
                  href="/demo"
                  className="group inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  Try the live demo
                  <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </aside>
          </article>
        </Container>
      </main>
      <Footer />
    </>
  )
}
