"use client"

import type { ReactNode } from "react"

import {
  Item,
  ItemActions,
  ItemContent,
  ItemTitle,
  ItemValue,
} from "@/src/shared/components/ui/item"

type WeeklySummaryFallbackRowProps = {
  title: string
  detail: string
  amount: ReactNode
}

/** Row shown when the related product is not loaded yet. */
export function WeeklySummaryFallbackRow({
  title,
  detail,
  amount,
}: WeeklySummaryFallbackRowProps) {
  return (
    <Item variant="plain" className={"border-b border-border/60"}>
      <ItemContent>
        <ItemTitle>{title}</ItemTitle>
      </ItemContent>
      <ItemActions>
        <ItemValue className="text-xs">{detail}</ItemValue>
        <span className="text-sm font-semibold tabular-nums">{amount}</span>
      </ItemActions>
    </Item>
  )
}
