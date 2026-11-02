import Link from "next/link"

import registry from "@/registry.json"

export default function Page() {
  return (
    <main className="mx-auto flex min-h-svh max-w-2xl flex-col gap-10 px-6 py-16">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">toolbelt</h1>
        <p className="text-muted-foreground">
          A composable developer toolbar, built from shadcn/ui components and
          handed out as a shadcn registry. Pick the tools it carries, or build
          your own.
        </p>
        <Link
          href="/demo"
          className="self-start text-sm font-medium underline underline-offset-4"
        >
          See it in action →
        </Link>
      </header>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-medium">Registry items</h2>
        {registry.items.length === 0 ? (
          <p className="text-sm text-muted-foreground">No items yet.</p>
        ) : (
          <ul className="flex flex-col gap-2 text-sm">
            {registry.items.map((item: { name: string }) => (
              <li key={item.name} className="font-mono">
                {item.name}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}
