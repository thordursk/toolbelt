import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { Footer } from "./_landing/footer"
import { SiteHeader } from "./_landing/hero"
import { LostTool } from "./_landing/lost-tool"
import { Container } from "./_landing/site"

export const metadata: Metadata = {
  title: "Page not found · toolbelt",
}

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main>
        <Container className="flex flex-col items-center pt-20 text-center sm:pt-32">
          <span className="mb-4 text-sm font-medium text-muted-foreground">
            404
          </span>
          <h1 className="max-w-xl text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
            This page isn&apos;t in your toolbelt
          </h1>
          <p className="mt-6 max-w-md text-base text-pretty text-muted-foreground sm:text-lg">
            We checked every state. This one&apos;s just missing.
          </p>

          <div className="mt-14 w-full sm:mt-16">
            <LostTool />
          </div>

          <div className="mt-14 flex flex-col items-center gap-3 sm:mt-16 sm:flex-row">
            <Link
              href="/"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-10 rounded-full px-5"
              )}
            >
              Back home
            </Link>
            <Link
              href="/demo"
              className={cn(
                buttonVariants({ variant: "ghost", size: "lg" }),
                "group h-10 rounded-full px-5 text-muted-foreground has-data-[icon=inline-end]:pr-4"
              )}
            >
              Try the live demo
              <ArrowRightIcon
                data-icon="inline-end"
                className="transition-transform group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </Container>
      </main>
      <Footer />
    </>
  )
}
