"use client"

import type { ReactNode } from "react"

import { RecycleBinEmpty } from "@/src/modules/finance/recycle-bin/components/recycle-bin-empty"
import { Card } from "@/src/shared/components/ui/card"

type RecycleBinListProps = {
  title: string
  emptyTitle: string
  emptyDescription: string
  rows: ReactNode[]
}

export function RecycleBinList({
  title,
  emptyTitle,
  emptyDescription,
  rows,
}: RecycleBinListProps) {
  if (rows.length === 0) {
    return <RecycleBinEmpty title={emptyTitle} description={emptyDescription} />
  }

  return (
    <section className="flex flex-col gap-2">
      <h2 className="px-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {title}
      </h2>
      <Card className="gap-0 bg-card p-1">{rows}</Card>
    </section>
  )
}
