"use client"

import { LandmarkIcon, WalletIcon } from "lucide-react"

import type { TransactionFilterDraft } from "@/src/modules/finance/shared/lib/ledger/transactions/transaction-filters"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { FieldError } from "@/src/shared/components/ui/field"

import { AmountField } from "./amount-field"
import { FilterSelect } from "./filter-select"
import type { FilterOption } from "./filter-options"

export function TransactionFilterAmountFields({
  draft,
  instrumentOptions,
  error,
  onPatch,
}: {
  draft: TransactionFilterDraft
  instrumentOptions: readonly FilterOption[]
  error: string | null
  onPatch: (patch: Partial<TransactionFilterDraft>) => void
}) {
  return (
    <SummarySection title="Cuenta y monto" icon={WalletIcon}>
      <FilterSelect
        id="transaction-filter-instrument"
        label="Cuenta o tarjeta"
        icon={LandmarkIcon}
        value={draft.instrument}
        options={instrumentOptions}
        onChange={(instrument) => onPatch({ instrument })}
      />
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
