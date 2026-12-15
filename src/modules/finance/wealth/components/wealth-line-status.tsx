"use client"

import type { ReactNode } from "react"

import { Money } from "@/src/modules/finance/shared/components/money"
import { formatCalendarDate } from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceBalanceDrift,
  FinanceBalanceSheetLine,
} from "@/src/modules/finance/shared/types/entities.types"

export function lineStatus({
  line,
  drift,
  display,
}: {
  line: FinanceBalanceSheetLine
  drift: FinanceBalanceDrift | null
  display: FinanceMoneyDisplay
}): ReactNode {
  if (line.kind === "RECEIVABLE") {
    if (line.doubtful) {
      return "Vencido hace más de 90 días"
    }
    if (line.dueDate) {
      return `Vence ${formatCalendarDate(line.dueDate, display.locale)}`
    }
    return "Sin fecha de vencimiento"
  }
  if (line.kind === "LOAN") {
    return "Deuda pendiente"
  }
  const difference = drift?.difference ?? line.driftDifference
  const balanceLabel =
    line.balanceBase === null ? (
      "Sin tasa de cambio"
    ) : line.hasDrift || difference !== null ? (
      difference ? (
        <>
          Diferencia{" "}
          <Money
            value={difference}
            display={{ ...display, currency: line.currency }}
          />
        </>
      ) : (
        "Descuadre"
      )
    ) : (
      "Cuadra con sus movimientos"
    )
  if (line.reconciliation === "NOT_APPLICABLE") {
    return balanceLabel
  }
  const reconciliationLabel =
    line.reconciliation === "PENDING" ? "Sin conciliar" : "Conciliado"
  return (
    <>
      {balanceLabel} · {reconciliationLabel}
    </>
  )
}
