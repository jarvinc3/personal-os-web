"use client"

import type { ReactNode } from "react"

import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "@/src/shared/components/ui/item"

type FactRowProps = {
  label: string
  value?: ReactNode
  description?: ReactNode
  isLast?: boolean
}

export function FactRow({
  label,
  value,
  description,
  isLast = false,
}: FactRowProps) {
  return (
    <Item
      variant="plain"
      className={isLast ? undefined : "border-b border-border/60"}
    >
      <ItemContent>
        <ItemTitle>{label}</ItemTitle>
        {description ? (
          <ItemDescription className="line-clamp-none text-xs break-words whitespace-normal">
            {description}
          </ItemDescription>
        ) : null}
      </ItemContent>
      {value === undefined ? null : (
        <ItemActions>
          <span className="text-sm font-semibold tabular-nums">{value}</span>
        </ItemActions>
      )}
    </Item>
  )
}
