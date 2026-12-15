"use client"

import { ScaleIcon, Trash2Icon } from "lucide-react"

import { Money } from "@/src/modules/finance/shared/components/money"
import { formatCalendarDate } from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import {
  FINANCE_RECONCILIATION_KIND_LABEL,
  type FinanceReconciliation,
} from "@/src/modules/finance/shared/types/entities.types"
import { Button } from "@/src/shared/components/ui/button"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemMedia,
  ItemTitle,
  ItemValue,
} from "@/src/shared/components/ui/item"
import { cn } from "@/src/shared/lib/utils"

type ReconciliationHistoryListProps = {
  items: readonly FinanceReconciliation[]
  display: FinanceMoneyDisplay
  isDeleting: boolean
  onDelete: (id: string) => void
}

function adjustmentsLabel(item: FinanceReconciliation): string {
  if (item.adjustments.length === 0) {
    return "Sin ajustes"
  }
  return item.adjustments
    .map((adjustment) => FINANCE_RECONCILIATION_KIND_LABEL[adjustment.kind])
    .join(", ")
}

export function ReconciliationHistoryList({
  items,
  display,
  isDeleting,
  onDelete,
}: ReconciliationHistoryListProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      {items.map((item, index) => (
        <Item
          key={item.id}
          variant="plain"
          className={cn(
            "px-3",
            index !== items.length - 1 && "border-b border-border/60"
          )}
        >
          <ItemMedia variant="icon">
            <ScaleIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>
              <Money
                value={item.realBalance}
                display={{ ...display, currency: item.currency }}
              />
            </ItemTitle>
          </ItemContent>
          <ItemActions>
            <ItemValue className="max-w-[45vw] truncate text-xs md:max-w-[22rem] md:text-right">
              {`${formatCalendarDate(item.asOfDate, display.locale)} · ${adjustmentsLabel(item)}`}
            </ItemValue>
            <span className="text-sm font-semibold tabular-nums">
              <Money
                value={item.difference}
                display={{
                  ...display,
                  currency: item.currency,
                  leadingSign: true,
                }}
              />
            </span>
            {index === 0 ? (
              <Button
                variant="ghost"
                size="icon"
                aria-label="Borrar conciliación"
                disabled={isDeleting}
                onClick={() => onDelete(item.id)}
              >
                <Trash2Icon className="size-4" />
              </Button>
            ) : null}
          </ItemActions>
        </Item>
      ))}
    </div>
  )
}
