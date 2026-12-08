"use client"

import { Building2Icon, PlusIcon } from "lucide-react"

import type { InstitutionStackItem } from "@/src/modules/finance/shared/lib/accounts/institution-stack"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { FinanceExpenseTrendBadge } from "@/src/modules/finance/shared/components/expense-trend-badge"
import { InstitutionSwapStack } from "@/src/modules/finance/products/components/institution-swap-stack"
import { AsyncRegion } from "@/src/modules/finance/shared/components/layout/async-region"
import { Button } from "@/src/shared/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { Skeleton } from "@/src/shared/components/ui/skeleton"
import type { ComponentProps } from "react"

type InstitutionsStackProps = {
  items: InstitutionStackItem[]
  display: FinanceMoneyDisplay
  isPending: boolean
  trend: ComponentProps<typeof FinanceExpenseTrendBadge>["trend"] | null
  onCreate: () => void
  onSelect: (item: InstitutionStackItem) => void
}

export function InstitutionsStack({
  items,
  display,
  isPending,
  trend,
  onCreate,
  onSelect,
}: InstitutionsStackProps) {
  return (
    <AsyncRegion
      pending={isPending}
      pendingFallback={
        <div className="flex flex-col gap-3">
          <Skeleton
            className="h-28 border border-border bg-muted/40"
            aria-hidden
          />
          <Skeleton
            className="h-28 border border-border bg-muted/40"
            aria-hidden
          />
        </div>
      }
      empty={items.length === 0}
      emptyFallback={
        <Empty className="py-8">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Building2Icon />
            </EmptyMedia>
            <EmptyTitle>Aún no hay instituciones</EmptyTitle>
            <EmptyDescription>
              Agrégala antes de crear una cuenta o una tarjeta. Tu cuenta de
              Efectivo se crea sola.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button onClick={onCreate}>
              <PlusIcon className="size-4 shrink-0" />
              Crear institución
            </Button>
          </EmptyContent>
        </Empty>
      }
    >
      <div className="relative z-10 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-lg font-medium text-foreground">Instituciones</p>
          {trend ? <FinanceExpenseTrendBadge trend={trend} /> : null}
        </div>
        <InstitutionSwapStack
          items={items}
          display={display}
          onSelect={onSelect}
        />
      </div>
    </AsyncRegion>
  )
}
