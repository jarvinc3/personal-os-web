"use client"

import type { ReactNode } from "react"

import {
  Item,
  ItemActions,
  ItemContent,
  ItemTitle,
} from "@/src/shared/components/ui/item"

type SubscriptionFactRowProps = {
  label: string
  children: ReactNode
  isLast?: boolean
}

export function SubscriptionFactRow({
  label,
  children,
  isLast = false,
}: SubscriptionFactRowProps) {
  return (
    <Item
      variant="plain"
      className={isLast ? undefined : "border-b border-border/60"}
    >
      <ItemContent>
        <ItemTitle>{label}</ItemTitle>
      </ItemContent>
      <ItemActions>{children}</ItemActions>
    </Item>
  )
}
