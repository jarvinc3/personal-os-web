"use client"

import type { ReactNode } from "react"

type WealthGroupSectionProps = {
  title: string
  totalLabel: ReactNode
  isEmpty: boolean
  emptyLabel: string
  children: ReactNode
}

export function WealthGroupSection({
  title,
  totalLabel,
  isEmpty,
  emptyLabel,
  children,
}: WealthGroupSectionProps) {
  return (
    <section className="flex flex-col gap-2">
      <div className="flex flex-row items-center justify-between gap-2 px-1">
        <h2 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {title}
        </h2>
        <span className="text-xs font-semibold tabular-nums">{totalLabel}</span>
      </div>
      {isEmpty ? (
        <p className="px-1 text-sm text-muted-foreground">{emptyLabel}</p>
      ) : (
        children
      )}
    </section>
  )
}
