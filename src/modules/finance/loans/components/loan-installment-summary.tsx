"use client"

import { LandmarkIcon } from "lucide-react"

import { formatCalendarDate } from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import {
  formatFinanceMoney,
  parseFinanceMoney,
  type FinanceMoneyDisplay,
} from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceLoanInstallment } from "@/src/modules/finance/shared/types/entities.types"
import { SummarySection } from "@/src/shared/components/data-display/summary"

type LoanInstallmentSummaryProps = {
  installment: FinanceLoanInstallment
  dueTotal: number
  display: FinanceMoneyDisplay
}

export function LoanInstallmentSummary({
  installment,
  dueTotal,
  display,
}: LoanInstallmentSummaryProps) {
  return (
    <SummarySection title="Cuota" icon={LandmarkIcon}>
      <p className="px-2 text-sm text-muted-foreground">
        {`Cuota ${installment.installmentNo} · vence el ${formatCalendarDate(installment.dueDate, display.locale)}`}
      </p>
      <dl className="grid grid-cols-2 gap-2 px-2 text-sm">
        <div>
          <dt className="text-xs text-muted-foreground">Capital</dt>
          <dd className="font-semibold tabular-nums">
            {formatFinanceMoney(installment.principal, display)}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Interés</dt>
          <dd className="font-semibold tabular-nums">
            {formatFinanceMoney(installment.interest, display)}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Seguro</dt>
          <dd className="font-semibold tabular-nums">
            {formatFinanceMoney(installment.insurance, display)}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Cargos y mora</dt>
          <dd className="font-semibold tabular-nums">
            {formatFinanceMoney(
              (parseFinanceMoney(installment.fees) ?? 0) +
                (parseFinanceMoney(installment.lateFee) ?? 0),
              display
            )}
          </dd>
        </div>
      </dl>
      <p className="px-2 text-sm font-semibold tabular-nums">
        {`Total ${formatFinanceMoney(dueTotal, display)}`}
      </p>
    </SummarySection>
  )
}
