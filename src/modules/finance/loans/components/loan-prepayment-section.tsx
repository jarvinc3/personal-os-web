"use client"

import { CalendarClockIcon, CoinsIcon, HandCoinsIcon } from "lucide-react"

import { FinanceMoneyField } from "@/src/modules/finance/shared/components/forms/money-field"
import { Money } from "@/src/modules/finance/shared/components/money"
import { DestinationTrigger } from "@/src/modules/finance/shared/components/pickers/destination-trigger"
import { CATALOG_NONE } from "@/src/modules/finance/shared/constants/catalog"
import {
  PREPAYMENT_MODE_EXPLANATION,
  type PrepaymentPreviewRow,
} from "@/src/modules/finance/shared/lib/instruments/loans/loan-prepayment"
import { encodeLedgerTarget } from "@/src/modules/finance/shared/lib/ledger/ledger-payloads"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { LoanPrepaymentMode } from "@/src/modules/finance/shared/lib/planning/planning-payloads"
import type { FinanceAccount } from "@/src/modules/finance/shared/types/entities.types"
import { Button } from "@/src/shared/components/ui/button"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/src/shared/components/ui/field"

type LoanPrepaymentSectionProps = {
  amount: {
    value: string
    error: string | null
    currency: string
    onChange: (amount: string) => void
  }
  mode: LoanPrepaymentMode
  onModeChange: (mode: LoanPrepaymentMode) => void
  account: {
    accounts: FinanceAccount[]
    effectiveAccountId: string
    display: FinanceMoneyDisplay
    onOpen: () => void
  }
  previewRows: PrepaymentPreviewRow[]
  penalty: number
  display: FinanceMoneyDisplay
}

export function LoanPrepaymentSection({
  amount,
  mode,
  onModeChange,
  account,
  previewRows,
  penalty,
  display,
}: LoanPrepaymentSectionProps) {
  return (
    <SummarySection title="Abono" icon={HandCoinsIcon}>
      <FinanceMoneyField
        calculatorKey="loan-prepayment-amount"
        label="Monto"
        amount={amount.value}
        onAmountChange={amount.onChange}
        onAmountCommit={amount.onChange}
        amountError={amount.error ?? undefined}
        currency={amount.currency}
      />
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant={mode === "REDUCE_TERM" ? "default" : "outline"}
          size="sm"
          onClick={() => onModeChange("REDUCE_TERM")}
        >
          <CalendarClockIcon className="size-4 shrink-0" />
          Reducir plazo
        </Button>
        <Button
          type="button"
          variant={mode === "REDUCE_INSTALLMENT" ? "default" : "outline"}
          size="sm"
          onClick={() => onModeChange("REDUCE_INSTALLMENT")}
        >
          <CoinsIcon className="size-4 shrink-0" />
          Reducir cuota
        </Button>
      </div>
      <FieldDescription className="text-xs">
        {PREPAYMENT_MODE_EXPLANATION[mode]}
      </FieldDescription>
      <Field className="gap-1">
        <FieldLabel className="text-sm text-muted-foreground">
          Cuenta de origen
        </FieldLabel>
        <DestinationTrigger
          destination={
            account.effectiveAccountId
              ? encodeLedgerTarget("account", account.effectiveAccountId)
              : CATALOG_NONE
          }
          accounts={account.accounts}
          cards={[]}
          display={account.display}
          placeholder="Elige la cuenta"
          onClick={account.onOpen}
        />
        {account.accounts.length === 0 ? (
          <FieldError>Necesitas una cuenta activa.</FieldError>
        ) : null}
      </Field>
      {previewRows.map((row, rowIndex) => (
        <FieldDescription key={rowIndex} className="text-xs">
          {row.map((part, partIndex) =>
            part.kind === "text" ? (
              <span key={partIndex}>{part.text}</span>
            ) : (
              <Money
                key={partIndex}
                value={part.value}
                display={part.display}
              />
            )
          )}
        </FieldDescription>
      ))}
      {penalty > 0 ? (
        <FieldDescription className="text-xs">
          Penalidad estimada <Money value={penalty} display={display} />
        </FieldDescription>
      ) : null}
    </SummarySection>
  )
}
