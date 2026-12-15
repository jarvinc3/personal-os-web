"use client"

import { Money } from "@/src/modules/finance/shared/components/money"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceCardStatement } from "@/src/modules/finance/shared/types/entities.types"

type CardStatementTotalsProps = {
  statement: FinanceCardStatement
  display: FinanceMoneyDisplay
}

export function CardStatementTotals({
  statement,
  display,
}: CardStatementTotalsProps) {
  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <TotalBox
          label="Balance al corte"
          amount={statement.closingBalance}
          display={display}
        />
        <TotalBox
          label="Mínimo"
          amount={statement.minimumPayment}
          display={display}
        />
        <TotalBox
          label="Pagado"
          amount={statement.paidAmount}
          display={display}
        />
        <TotalBox
          label="Saldo del corte"
          amount={statement.remaining}
          display={display}
        />
      </div>

      <p className="text-xs text-muted-foreground">
        El saldo del corte es acumulativo: incluye los cortes anteriores y no se
        suma como una deuda aparte.
      </p>
    </>
  )
}

type TotalBoxProps = {
  label: string
  amount: string
  display: FinanceMoneyDisplay
}

function TotalBox({ label, amount, display }: TotalBoxProps) {
  return (
    <div className="rounded-2xl border border-border bg-card p-3">
      <p className="text-[11px] tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      <p className="text-lg font-semibold tabular-nums">
        <Money value={amount} display={display} />
      </p>
    </div>
  )
}
