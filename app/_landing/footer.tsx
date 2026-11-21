import Image from "next/image"
import Link from "next/link"

import { Container, Logo } from "./site"

const LINKS = [
  { label: "Docs", href: "/docs" },
  { label: "Live demo", href: "/demo" },
  { label: "Playground", href: "/playground" },
]

export function Footer() {
  return (
    <footer className="mt-24 border-t pb-[env(safe-area-inset-bottom)] sm:mt-32">
      <Container className="flex flex-col items-center justify-between gap-3 pt-6 pb-12 text-sm text-muted-foreground sm:flex-row sm:pb-16">
        <div className="flex items-center gap-5">
          <Link
            href="/"
            className="flex items-center gap-2 font-semibold tracking-tight text-foreground"
          >
            <Logo className="size-4" />
            toolbelt
          </Link>
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="transition-colors hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </div>
        <p className="flex items-center gap-2">
          Made by
          {/* The period sits outside the link but tight against it */}
          <span className="flex items-center">
            <a
              href="https://x.com/doddiskula"
              target="_blank"
              rel="noopener noreferrer"
              className="group/author flex items-center gap-1.5 font-medium text-foreground"
            >
              <Image
                src="/doddi.png"
                alt=""
                width={20}
                height={20}
                className="size-5 rounded-full"
              />
              <span className="underline-offset-4 group-hover/author:underline">
                Doddi
              </span>
            </a>
            .
          </span>
        </p>
      </Container>
    </footer>
  )
}
