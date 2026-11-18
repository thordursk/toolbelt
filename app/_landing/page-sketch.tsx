import { cn } from "@/lib/utils"

/**
 * A page sketched in blocks, as a desktop browser would show an app; faded,
 * so the devtools over it stand out
 */
export function PageSketch() {
  return (
    <div className="flex flex-col gap-8 px-6 pt-12 opacity-40 sm:px-12 sm:pt-14">
      <div className="hidden items-center justify-center gap-5 md:flex">
        {[40, 52, 36, 44].map((width) => (
          <span
            key={width}
            className="h-1.5 rounded-full bg-muted-foreground/25"
            style={{ width }}
          />
        ))}
      </div>
      <div className="flex flex-col items-center gap-3 pt-2 sm:pt-6">
        <span className="h-2.5 w-24 rounded-full bg-muted-foreground/25" />
        <span className="h-6 w-3/4 max-w-lg rounded-full bg-foreground/20" />
        <span className="h-6 w-1/2 max-w-sm rounded-full bg-foreground/20" />
        <span className="mt-1 h-2 w-2/3 max-w-md rounded-full bg-muted-foreground/20" />
      </div>
      {/* A table further down, as a dashboard's page has */}
      <div className="mx-auto flex w-full max-w-3xl flex-col rounded-lg border">
        {[64, 48, 72, 56].map((width, index) => (
          <div
            key={width}
            className={cn(
              "flex items-center gap-4 px-4 py-3",
              index > 0 && "border-t"
            )}
          >
            <span className="size-5 rounded-full bg-muted-foreground/20" />
            <span
              className="h-2 rounded-full bg-foreground/20"
              style={{ width: `${width / 2}%` }}
            />
            <span className="ml-auto h-2 w-12 rounded-full bg-muted-foreground/20" />
          </div>
        ))}
      </div>
    </div>
  )
}
