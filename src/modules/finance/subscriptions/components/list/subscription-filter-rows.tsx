"use client"

import { ChevronRightIcon } from "lucide-react"

import type { SubscriptionFilterRow } from "@/src/modules/finance/subscriptions/components/list/use-subscription-filters-sheet"
import { Card } from "@/src/shared/components/ui/card"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"

type SubscriptionFilterRowsProps = {
  rows: SubscriptionFilterRow[]
}

export function SubscriptionFilterRows({ rows }: SubscriptionFilterRowsProps) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="px-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
        Filtros
      </h2>
      <Card className="gap-0 bg-card p-1">
        <ItemGroup className="gap-0 divide-y divide-border/60">
          {rows.map(({ key, label, value, icon: Icon, onPress }) => (
            <Item
              key={key}
              variant="plain"
              className="min-h-[52px] px-3 py-3"
              render={<button type="button" onClick={onPress} />}
            >
              <ItemMedia className="size-9 rounded-md bg-muted">
                <Icon className="size-4.5" />
              </ItemMedia>
              <ItemContent className="gap-0.5">
                <div className="flex flex-col gap-0.5 md:flex-row md:items-center md:justify-between md:gap-3">
                  <ItemTitle className="text-sm font-normal md:text-base">
                    {label}
                  </ItemTitle>
                  <ItemDescription className="max-w-[90%] truncate text-xs md:text-right">
                    {value}
                  </ItemDescription>
                </div>
              </ItemContent>
              <ItemActions>
                <ChevronRightIcon className="size-4.5 text-muted-foreground" />
              </ItemActions>
            </Item>
          ))}
        </ItemGroup>
      </Card>
    </section>
  )
}
