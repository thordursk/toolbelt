import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"

import { TOOL_SHEET, ToolRowTrigger } from "./built-in-tools"
import { CopyPromptButton, PromptCard } from "./prompt-card"
import { ItemList, QuietLink } from "./site"

export function PromptSheet({
  label,
  title,
  icon,
  overview,
  parts,
  prompt,
  promptTitle,
  docsHref,
  children,
}: {
  label: string
  title: string
  icon: React.ReactNode
  overview: string
  parts: { title: string; description: string }[]
  prompt: string
  promptTitle: string
  docsHref: string
  children: React.ReactNode
}) {
  return (
    <Sheet>
      <ToolRowTrigger label={label}>{children}</ToolRowTrigger>
      <SheetContent className={TOOL_SHEET}>
        <SheetHeader className="gap-1.5 p-6 pr-14">
          <SheetTitle className="flex items-center gap-2 [&_svg]:size-4 [&_svg]:text-muted-foreground">
            {icon}
            {title}
          </SheetTitle>
          <SheetDescription className="text-pretty">
            {overview}
          </SheetDescription>
        </SheetHeader>
        <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-6 pb-6">
          <ItemList
            titleClassName="sm:w-28"
            items={parts.map((part) => ({
              key: part.title,
              title: part.title,
              description: part.description,
            }))}
          />
          <PromptCard
            prompt={prompt}
            title={promptTitle}
            collapsed
            copyButton={false}
            className="shrink-0"
          />
        </div>
        <SheetFooter className="flex-row items-center justify-between border-t px-6">
          <QuietLink href={docsHref}>Read the docs</QuietLink>
          <CopyPromptButton
            text={prompt}
            label="Copy prompt"
            variant="outline"
            size="sm"
          />
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
