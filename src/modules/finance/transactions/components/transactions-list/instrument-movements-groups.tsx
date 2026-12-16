"use client"

import type { TransactionMonthGroup } from "@/src/modules/finance/shared/lib/ledger/timeline/group-transactions-by-month"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { movementTouchesInstrument } from "@/src/modules/finance/shared/lib/ledger/transactions/transactions-query"
import { recordOptionsToRowActions } from "@/src/modules/finance/shared/lib/actions/record-option-actions"
import { RowActionSurface } from "@/src/shared/components/lists/row-actions"
import type { FinanceCategory } from "@/src/modules/finance/shared/types/entities.types"
import { TransactionMovementRow } from "@/src/modules/finance/transactions/components/transaction-detail/transaction-movement-row"
import type { FinanceMovementsSource } from "@/src/modules/finance/transactions/components/transactions-list/use-instrument-movements"
import type { TransactionRowActions } from "@/src/modules/finance/transactions/hooks/row-actions/use-transaction-row-actions"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { cn } from "@/src/shared/lib/utils"

type InstrumentMovementsGroupsProps = {
  groups: TransactionMonthGroup[]
  categories: FinanceCategory[]
  display: FinanceMoneyDisplay
  sources: readonly FinanceMovementsSource[]
  rowActions: TransactionRowActions
}

export function InstrumentMovementsGroups({
  groups,
  categories,
  display,
  sources,
  rowActions,
}: InstrumentMovementsGroupsProps) {
  return (
    <>
      {groups.map((group) => (
        <section key={group.key} className="flex flex-col gap-2">
          <p className="px-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            {group.label}
          </p>
          <div className="overflow-hidden rounded-2xl border border-border">
            {group.items.map((transaction, index) => {
              const instrument = sources.find((source) =>
                movementTouchesInstrument(transaction, source)
              )
              return (
                <div
                  key={transaction.id}
                  className={cn(
                    index !== group.items.length - 1 &&
                      "border-b border-border/60"
                  )}
                >
                  <RowActionSurface
                    actions={recordOptionsToRowActions(
                      rowActions.optionsFor(transaction)
                    )}
                  >
                    <TransactionMovementRow
                      transaction={transaction}
                      categories={categories}
                      display={display}
                      instrument={instrument}
                      href={APP_ROUTES.app.financeTransaction(transaction.id)}
                    />
                  </RowActionSurface>
                </div>
              )
            })}
          </div>
        </section>
      ))}
    </>
  )
}
