"use client"

import { ScaleIcon } from "lucide-react"

import { FinanceDateField } from "@/src/modules/finance/shared/components/forms/date-field"
import { FinanceMoneyField } from "@/src/modules/finance/shared/components/forms/money-field"
import { Money } from "@/src/modules/finance/shared/components/money"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { FieldDescription } from "@/src/shared/components/ui/field"

type ReconciliationBalanceSectionProps = {
  appBalance: string
  realBalance: string
  asOfDate: string
  difference: number | null
  currency: string
  display: FinanceMoneyDisplay
  onRealBalanceChange: (amount: string) => void
  onAsOfDateChange: (date: string) => void
}

export function ReconciliationBalanceSection({
  appBalance,
  realBalance,
  asOfDate,
  difference,
  currency,
  display,
  onRealBalanceChange,
  onAsOfDateChange,
}: ReconciliationBalanceSectionProps) {
  return (
    <SummarySection title="Saldo" icon={ScaleIcon}>
      <p className="px-1 text-sm text-muted-foreground">
        Saldo en la app{" "}
        <span className="font-medium text-foreground tabular-nums">
          <Money value={appBalance} display={display} />
        </span>
      </p>
      <FinanceMoneyField
        calculatorKey="reconciliation-real-balance"
        label="Saldo real del banco"
        amount={realBalance}
        onAmountChange={onRealBalanceChange}
        onAmountCommit={onRealBalanceChange}
        currency={currency}
      />
      <FinanceDateField
        label="Fecha de corte"
        value={asOfDate}
        onChange={onAsOfDateChange}
      />
      {difference !== null ? (
        <p className="px-1 text-sm text-muted-foreground">
          Diferencia{" "}
          <span
            className={
              difference === 0
                ? "font-medium text-foreground tabular-nums"
                : "font-medium text-destructive tabular-nums"
            }
          >
            <Money
              value={difference}
              display={{ ...display, leadingSign: true }}
            />
          </span>
        </p>
      ) : null}
      <FieldDescription className="text-xs">
        La diferencia queda como ajustes categorizados.
      </FieldDescription>
    </SummarySection>
  )
}
