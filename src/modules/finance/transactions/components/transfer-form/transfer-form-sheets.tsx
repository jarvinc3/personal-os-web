"use client"

import { DestinationPickerSheet } from "@/src/modules/finance/shared/components/pickers/destination-picker-sheet"
import { FinanceCurrencyPickerSheet } from "@/src/modules/finance/shared/components/pickers/finance-currency-picker-sheet"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceCard,
  FinanceInstitution,
} from "@/src/modules/finance/shared/types/entities.types"
import {
  transferDestinationPickerHeader,
  type GuidedTransferStep,
} from "@/src/modules/finance/transactions/lib/transfer/guided-transfer"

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
  isEdit: boolean
  guidedStep: GuidedTransferStep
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
  isEdit,
  guidedStep,
  onSelectTarget,
  onSelectCurrency,
}: TransferFormSheetsProps) {
  const targetPicker = picker === "to" ? "to" : "from"
  const destinationHeader = transferDestinationPickerHeader({
    isEdit,
    guidedStep,
    target: targetPicker,
  })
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
        title={destinationHeader.title}
        description={destinationHeader.description}
        onSelect={onSelectTarget}
      />
    </>
  )
}
