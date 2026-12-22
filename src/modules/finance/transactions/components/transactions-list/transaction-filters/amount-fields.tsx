"use client"

import { WalletIcon } from "lucide-react"

import { DestinationTrigger } from "@/src/modules/finance/shared/components/pickers/destination-trigger"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { TransactionFilterDraft } from "@/src/modules/finance/shared/lib/ledger/transactions/transaction-filters"
import type {
  FinanceAccount,
  FinanceCard,
} from "@/src/modules/finance/shared/types/entities.types"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Field, FieldError, FieldLabel } from "@/src/shared/components/ui/field"

import { AmountField } from "./amount-field"

export function TransactionFilterAmountFields({
  draft,
  accounts,
  cards,
  display,
  error,
  onOpenDestination,
  onPatch,
}: {
  draft: TransactionFilterDraft
  accounts: readonly FinanceAccount[]
  cards: readonly FinanceCard[]
  display: FinanceMoneyDisplay
  error: string | null
  onOpenDestination: () => void
  onPatch: (patch: Partial<TransactionFilterDraft>) => void
}) {
  return (
    <SummarySection title="Cuenta y monto" icon={WalletIcon}>
      <Field className="gap-1">
        <FieldLabel className="text-sm text-muted-foreground">
          Cuenta o tarjeta
        </FieldLabel>
        <DestinationTrigger
          destination={draft.instrument}
          accounts={[...accounts]}
          cards={[...cards]}
          display={display}
          placeholder="Todas las cuentas y tarjetas"
          onClick={onOpenDestination}
        />
      </Field>
      <div className="grid gap-3 sm:grid-cols-2">
        <AmountField
          id="transaction-filter-amount-min"
          label="Monto mínimo"
          value={draft.amountMin}
          invalid={Boolean(error)}
          onChange={(amountMin) => onPatch({ amountMin })}
        />
        <AmountField
          id="transaction-filter-amount-max"
          label="Monto máximo"
          value={draft.amountMax}
          invalid={Boolean(error)}
          onChange={(amountMax) => onPatch({ amountMax })}
        />
      </div>
      {error ? <FieldError>{error}</FieldError> : null}
    </SummarySection>
  )
}
