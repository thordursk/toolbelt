import Image from "next/image"
import Link from "next/link"

import { GITHUB_URL } from "./github-link"
import { Container, Logo } from "./site"

const LINKS = [
  { label: "Why", href: "/why" },
  { label: "Docs", href: "/docs" },
  { label: "Demo", href: "/demo" },
]

export function Footer() {
  return (
    <footer className="mt-24 border-t pb-[env(safe-area-inset-bottom)] sm:mt-32">
      <Container className="flex flex-col items-center justify-between gap-3 pt-6 pb-12 text-sm text-muted-foreground sm:flex-row sm:pb-16">
        <div className="flex items-center gap-5">
          <Link
            href="/"
            className="flex items-center gap-2 font-wordmark font-semibold tracking-tight text-foreground"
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
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-foreground"
          >
            GitHub
          </a>
        </div>
        <p className="flex items-center gap-2">
          Made by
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
