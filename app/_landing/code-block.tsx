import { ChevronRightIcon } from "lucide-react"

import { cn } from "@/lib/utils"

import { CopyButton } from "./copy-button"

type Language = "tsx" | "json" | "bash"

// One capture group each, so split() hands back the matches between the text
const TOKENS: Record<Language, RegExp> = {
  tsx: /(\/\/.*$|\{\/\*.*?\*\/\}|"[^"]*"|<\/?[A-Za-z][\w.]*|\/?>|\b(?:import|from|export|function|return|const)\b|\b[a-z]\w*(?==))/gm,
  json: /("[^"]*"(?=\s*:)|"[^"]*")/gm,
  bash: /(#.*$|@toolbelt\/[\w-]+|https?:\/\/\S+)/gm,
}

const KEYWORD = /^(?:import|from|export|function|return|const)$/

function tokenClass(token: string) {
  if (
    token.startsWith("//") ||
    token.startsWith("{/*") ||
    token.startsWith("#")
  )
    return "text-muted-foreground/70 italic"
  if (token.startsWith('"') || token.startsWith("http"))
    return "text-emerald-700 dark:text-emerald-300"
  if (token.startsWith("@toolbelt")) return "text-foreground font-medium"
  if (token.startsWith("<") || token.endsWith(">"))
    return "text-sky-700 dark:text-sky-300"
  if (KEYWORD.test(token)) return "text-violet-700 dark:text-violet-300"
  return "text-amber-700 dark:text-amber-200"
}

/** A few colours for the snippets on the page: enough to read, no grammar */
function Highlighted({ code, language }: { code: string; language: Language }) {
  const parts = code.split(TOKENS[language])
  if (language === "json") {
    // Keys are the strings followed by a colon, values the rest
    return parts.map((part, index) =>
      index % 2 ? (
        <span
          key={index}
          className={
            /^\s*:/.test(parts[index + 1] ?? "")
              ? "text-sky-700 dark:text-sky-300"
              : "text-emerald-700 dark:text-emerald-300"
          }
        >
          {part}
        </span>
      ) : (
        part
      )
    )
  }
  return parts.map((part, index) =>
    index % 2 ? (
      <span key={index} className={tokenClass(part)}>
        {part}
      </span>
    ) : (
      part
    )
  )
}

/**
 * A snippet in a frame, with its file name and a copy button. `collapsed`
 * shows only the frame's header, which opens it
 */
export function CodeBlock({
  code,
  language,
  title,
  collapsed = false,
  className,
}: {
  code: string
  language: Language
  title?: string
  collapsed?: boolean
  className?: string
}) {
  const frame = cn(
    "overflow-hidden rounded-xl border bg-card/60 shadow-sm",
    className
  )
  const name = (
    <span className="truncate font-mono text-xs text-muted-foreground">
      {title ?? language}
    </span>
  )
  const copy = <CopyButton text={code} label={`Copy ${title ?? "code"}`} />
  const snippet = (
    <pre className="overflow-x-auto border-t p-4 font-mono text-[13px] leading-6">
      <code>
        <Highlighted code={code} language={language} />
      </code>
    </pre>
  )

  if (collapsed)
    return (
      // A disclosure of its own, no script: the header toggles it, and the
      // copy button sits over the header's end, outside the toggle
      <details className={cn(frame, "group/code relative")}>
        <summary className="flex h-9 cursor-pointer list-none items-center gap-2 bg-muted/40 pr-10 pl-3 [&::-webkit-details-marker]:hidden">
          <ChevronRightIcon className="size-3.5 shrink-0 text-muted-foreground transition-transform group-open/code:rotate-90" />
          {name}
        </summary>
        <div className="absolute top-1.5 right-1.5">{copy}</div>
        {snippet}
      </details>
    )

  return (
    <div className={frame}>
      <div className="flex h-9 items-center justify-between gap-2 bg-muted/40 pr-1.5 pl-3.5">
        {name}
        {copy}
      </div>
      {snippet}
    </div>
  )
}
