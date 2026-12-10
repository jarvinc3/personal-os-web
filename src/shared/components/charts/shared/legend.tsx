import { cn } from "@/src/shared/lib/utils"

export type ChartLegendItem = {
  label: string
  color: string
  value?: string
}

type ChartLegendProps = {
  items: readonly ChartLegendItem[]
  className?: string
}

export function ChartLegend({ items, className }: ChartLegendProps) {
  if (items.length === 0) {
    return null
  }

  return (
    <ul
      className={cn(
        "flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted-foreground",
        className
      )}
    >
      {items.map((item) => (
        <li key={item.label} className="flex min-w-0 items-center gap-1.5">
          <span
            aria-hidden="true"
            className="size-2.5 shrink-0 rounded-[3px]"
            style={{ backgroundColor: item.color }}
          />
          <span className="truncate">{item.label}</span>
          {item.value ? (
            <span className="shrink-0 tabular-nums">{item.value}</span>
          ) : null}
        </li>
      ))}
    </ul>
  )
}
