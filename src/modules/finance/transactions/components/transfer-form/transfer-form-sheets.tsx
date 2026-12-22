"use client"

import { DestinationPickerSheet } from "@/src/modules/finance/shared/components/pickers/destination-picker-sheet"
import { FinanceCurrencyPickerSheet } from "@/src/modules/finance/shared/components/pickers/finance-currency-picker-sheet"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceCard,
  FinanceInstitution,
} from "@/src/modules/finance/shared/types/entities.types"

export type TransferFormPicker = "none" | "from" | "to" | "currency"

type TransferFormSheetsProps = {
  picker: TransferFormPicker
  closeHandlerFor: (picker: TransferFormPicker) => (isOpen: boolean) => void
  institutions: FinanceInstitution[]
  accounts: FinanceAccount[]
  cards: FinanceCard[]
  display: FinanceMoneyDisplay
  currency: string
  defaultCurrency: string
  excludeTarget: string | null
  onSelectTarget: (target: string) => void
  onSelectCurrency: (currency: string) => void
}

export function TransferFormSheets({
  picker,
  closeHandlerFor,
  institutions,
  accounts,
  cards,
  display,
  currency,
  defaultCurrency,
  excludeTarget,
  onSelectTarget,
  onSelectCurrency,
}: TransferFormSheetsProps) {
  const targetPicker = picker === "to" ? "to" : "from"
  return (
    <>
      <FinanceCurrencyPickerSheet
        open={picker === "currency"}
        onOpenChange={closeHandlerFor("currency")}
        value={currency || defaultCurrency}
        onSelect={onSelectCurrency}
      />

      <DestinationPickerSheet
        open={picker === "from" || picker === "to"}
        onOpenChange={closeHandlerFor(targetPicker)}
        institutions={institutions}
        accounts={accounts}
        cards={cards}
        accountsOnly
        display={{ ...display, currency: currency || display.currency }}
        excludeTarget={excludeTarget}
        closeOnSelect={false}
        resetKey={targetPicker}
        onSelect={onSelectTarget}
      />
    </>
  )
}
