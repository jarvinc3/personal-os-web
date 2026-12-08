"use client"

import { SearchIcon, SlidersHorizontalIcon, XIcon } from "lucide-react"

import type { SubscriptionFilterChip } from "@/src/modules/finance/subscriptions/lib/subscription-filters"
import { Badge } from "@/src/shared/components/ui/badge"
import { Button } from "@/src/shared/components/ui/button"

type SubscriptionsListHeaderProps = {
  count: number
  activeFilterCount: number
  chips: SubscriptionFilterChip[]
  onOpenFilters: () => void
  onClearFilter: (chip: SubscriptionFilterChip) => void
}

export function SubscriptionsListHeader({
  count,
  activeFilterCount,
  chips,
  onOpenFilters,
  onClearFilter,
}: SubscriptionsListHeaderProps) {
  return (
    <>
      <div className="flex flex-row items-center justify-between gap-2 px-1">
        <h2 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Mis suscripciones
        </h2>
        <div className="flex items-center gap-1">
          <span className="text-sm font-normal text-muted-foreground tabular-nums">
            {count}
          </span>
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Buscar suscripción"
            onClick={onOpenFilters}
          >
            <SearchIcon className="size-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Filtros"
            className="relative"
            onClick={onOpenFilters}
          >
            <SlidersHorizontalIcon className="size-4" />
            {activeFilterCount > 0 ? (
              <Badge
                variant="info"
                className="absolute -top-1.5 -right-1.5 h-4 min-w-4 px-1"
              >
                {activeFilterCount}
              </Badge>
            ) : null}
          </Button>
        </div>
      </div>
      {chips.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {chips.map((chip) => (
            <Button
              key={`${chip.key}-${chip.categoryId ?? ""}`}
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => onClearFilter(chip)}
            >
              {chip.label}
              <XIcon className="size-3.5 shrink-0" />
            </Button>
          ))}
        </div>
      ) : null}
    </>
  )
}
