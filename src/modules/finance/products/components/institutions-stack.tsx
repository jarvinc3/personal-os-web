"use client"

import {
  Building2Icon,
  GalleryHorizontalIcon,
  LayersIcon,
  PlusIcon,
} from "lucide-react"
import { useState } from "react"

import type { InstitutionStackItem } from "@/src/modules/finance/shared/lib/accounts/institution-stack"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { FinanceExpenseTrendBadge } from "@/src/modules/finance/shared/components/expense-trend-badge"
import { InstitutionSwapStack } from "@/src/modules/finance/products/components/institution-swap-stack"
import type { RowContextAction } from "@/src/shared/components/lists/row-context-menu"
import {
  readInstitutionView,
  writeInstitutionView,
  type InstitutionView,
} from "@/src/modules/finance/products/lib/institution-view"
import { FINANCE_SECTION_LABEL_CLASS } from "@/src/modules/finance/shared/components/layout/section-label"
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
  rowActionsForItem?: (
    item: InstitutionStackItem
  ) => readonly RowContextAction[]
}

export function InstitutionsStack({
  items,
  display,
  isPending,
  trend,
  onCreate,
  onSelect,
  rowActionsForItem,
}: InstitutionsStackProps) {
  const [view, setView] = useState<InstitutionView>(() => readInstitutionView())
  const isDeployed = view === "carousel"

  function toggleView() {
    const next: InstitutionView = isDeployed ? "stacked" : "carousel"
    writeInstitutionView(next)
    setView(next)
  }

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
          <p className={FINANCE_SECTION_LABEL_CLASS}>Instituciones</p>
          <div className="flex shrink-0 items-center gap-2">
            {trend ? <FinanceExpenseTrendBadge trend={trend} /> : null}
            {items.length > 1 ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-expanded={isDeployed}
                onClick={toggleView}
              >
                {isDeployed ? (
                  <LayersIcon className="size-4 shrink-0" />
                ) : (
                  <GalleryHorizontalIcon className="size-4 shrink-0" />
                )}
                {isDeployed ? "Apilar" : "Desplegar"}
              </Button>
            ) : null}
          </div>
        </div>
        <InstitutionSwapStack
          items={items}
          display={display}
          deployed={isDeployed}
          onSelect={onSelect}
          rowActionsForItem={rowActionsForItem}
        />
      </div>
    </AsyncRegion>
  )
}
