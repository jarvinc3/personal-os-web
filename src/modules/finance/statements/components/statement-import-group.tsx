import type { ReactNode } from "react"

type StatementImportGroupProps = {
  title: string
  description: string
  emptyLabel: string
  children: ReactNode
}

/** One reviewed group of statement lines. */
export function StatementImportGroup({
  title,
  description,
  emptyLabel,
  children,
}: StatementImportGroupProps) {
  return (
    <section className="flex flex-col gap-2">
      <div className="flex min-w-0 flex-col gap-0.5 px-1">
        <h2 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {title}
        </h2>
        {description ? (
          <p className="text-xs text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {children ?? (
        <p className="rounded-2xl border border-dashed border-border p-4 text-sm text-muted-foreground">
          {emptyLabel}
        </p>
      )}
    </section>
  )
}
