"use client"

import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceCardStatementMovement } from "@/src/modules/finance/shared/types/entities.types"
import {
  fromStatementLine,
  StatementMovementRow,
} from "@/src/modules/finance/transactions"

type CardStatementMovementsProps = {
  title: string
  movements: readonly FinanceCardStatementMovement[]
  display: FinanceMoneyDisplay
  emptyLabel: string
}

export function CardStatementMovements({
  title,
  movements,
  display,
  emptyLabel,
}: CardStatementMovementsProps) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="px-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {title}
      </h2>
      {movements.length === 0 ? (
        <p className="px-1 text-sm text-muted-foreground">{emptyLabel}</p>
      ) : (
        <div className="rounded-2xl border border-border bg-card">
          {movements.map((movement, index) => (
            <StatementMovementRow
              key={movement.id}
              movement={fromStatementLine(movement)}
              display={display}
              isLast={index === movements.length - 1}
            />
          ))}
        </div>
      )}
    </section>
  )
}
