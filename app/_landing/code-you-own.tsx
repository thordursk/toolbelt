import { FileCodeIcon, FolderIcon } from "lucide-react"

/**
 * The files an install leaves in a project, in a folder of their own, as a
 * tree whose rows light up under the pointer. Two of them are the app's own
 * tools, next to the one it added
 */

type Origin = "added" | "yours"

const FILES: { folder: string; name: string; origin: Origin }[] = [
  { folder: "components/toolbelt", name: "toolbelt.tsx", origin: "added" },
  {
    folder: "components/toolbelt",
    name: "toolbelt-settings.tsx",
    origin: "added",
  },
  {
    folder: "components/toolbelt/tools",
    name: "viewport.tsx",
    origin: "added",
  },
  {
    folder: "components/toolbelt/tools",
    name: "feature-flags.tsx",
    origin: "yours",
  },
  {
    folder: "components/toolbelt/tools",
    name: "role-switcher.tsx",
    origin: "yours",
  },
]

const FOLDERS = [...new Set(FILES.map((file) => file.folder))]

export function CodeYouOwn() {
  return (
    <div className="absolute inset-x-6 top-10 flex flex-col rounded-xl border bg-background p-3 font-mono text-sm shadow-sm sm:inset-x-10 sm:top-12 dark:shadow-lg">
      {FOLDERS.map((folder) => (
        <div key={folder} className="flex flex-col">
          <div className="flex items-center gap-2.5 px-2 py-1 text-muted-foreground">
            <FolderIcon className="size-4 shrink-0" />
            {folder}
          </div>
          {FILES.filter((file) => file.folder === folder).map((file) => (
            <div
              key={file.name}
              className="flex items-center gap-2.5 rounded-md py-1 pr-2 pl-8 hover:bg-muted"
            >
              <FileCodeIcon className="size-4 shrink-0 text-muted-foreground" />
              <span className="truncate">{file.name}</span>
              {file.origin === "added" ? (
                <span className="ml-auto shrink-0 text-emerald-600 dark:text-emerald-400">
                  + added
                </span>
              ) : (
                <span className="ml-auto shrink-0 text-muted-foreground">
                  yours
                </span>
              )}
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}
