"use client"

import { LandmarkIcon, PlusIcon, TagsIcon, Trash2Icon } from "lucide-react"

import { FinanceMoneyField } from "@/src/modules/finance/shared/components/forms/money-field"
import { Money } from "@/src/modules/finance/shared/components/money"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import {
  FINANCE_RECONCILIATION_KIND_LABEL,
  FINANCE_RECONCILIATION_KINDS,
  type FinanceReconciliationKind,
  type FinanceReconciliationLineDraft,
} from "@/src/modules/finance/shared/types/entities.types"
import { Button } from "@/src/shared/components/ui/button"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/shared/components/ui/select"

/** Labels for the split kind selector, read by the trigger as the selected text. */
const RECONCILIATION_KIND_ITEMS = FINANCE_RECONCILIATION_KINDS.map((kind) => ({
  value: kind,
  label: FINANCE_RECONCILIATION_KIND_LABEL[kind],
}))

type ReconciliationLinesSectionProps = {
  lines: readonly FinanceReconciliationLineDraft[]
  linesTotal: number
  difference: number
  matches: boolean
  currency: string
  display: FinanceMoneyDisplay
  onUpdate: (
    index: number,
    next: Partial<FinanceReconciliationLineDraft>
  ) => void
  onAdd: () => void
  onRemove: (index: number) => void
}

export function ReconciliationLinesSection({
  lines,
  linesTotal,
  difference,
  matches,
  currency,
  display,
  onUpdate,
  onAdd,
  onRemove,
}: ReconciliationLinesSectionProps) {
  return (
    <SummarySection title="Reparto" icon={LandmarkIcon}>
      <p className="px-1 text-sm text-muted-foreground">
        Los ajustes deben sumar{" "}
        <span className="font-medium text-foreground tabular-nums">
          <Money
            value={difference}
            display={{ ...display, leadingSign: true }}
          />
        </span>
        . Llevas{" "}
        <span
          className={
            matches
              ? "font-medium text-[var(--success)] tabular-nums"
              : "font-medium text-destructive tabular-nums"
          }
        >
          <Money
            value={linesTotal}
            display={{ ...display, leadingSign: true }}
          />
        </span>
        .
      </p>
      {lines.map((line, index) => (
        <div key={index} className="flex flex-col gap-2 px-1">
          <div className="flex items-center gap-2">
            <div className="min-w-0 flex-1">
              <Select
                value={line.kind}
                onValueChange={(value) =>
                  onUpdate(index, {
                    kind: value as FinanceReconciliationKind,
                  })
                }
                items={RECONCILIATION_KIND_ITEMS}
              >
                <SelectTrigger className="relative w-full cursor-pointer pl-9">
                  <TagsIcon className="pointer-events-none absolute left-3 size-4.5 text-muted-foreground" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FINANCE_RECONCILIATION_KINDS.map((kind) => (
                    <SelectItem key={kind} value={kind}>
                      {FINANCE_RECONCILIATION_KIND_LABEL[kind]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {lines.length > 1 ? (
              <Button
                variant="ghost"
                size="icon"
                aria-label="Quitar línea"
                onClick={() => onRemove(index)}
              >
                <Trash2Icon className="size-4" />
              </Button>
            ) : null}
          </div>
          <FinanceMoneyField
            calculatorKey="reconciliation-line-amount"
            label="Monto"
            amount={line.amount}
            onAmountChange={(value) => onUpdate(index, { amount: value })}
            onAmountCommit={(value) => onUpdate(index, { amount: value })}
            currency={currency}
          />
        </div>
      ))}
      <Button variant="outline" className="mx-1" onClick={onAdd}>
        <PlusIcon className="size-4 shrink-0" />
        Añadir línea
      </Button>
    </SummarySection>
  )
}
