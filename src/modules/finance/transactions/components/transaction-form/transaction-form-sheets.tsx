"use client"

import { CategoryPickerSheet } from "@/src/modules/finance/shared/components/pickers/category-picker-sheet"
import { DestinationPickerSheet } from "@/src/modules/finance/shared/components/pickers/destination-picker-sheet"
import { FinanceCurrencyPickerSheet } from "@/src/modules/finance/shared/components/pickers/finance-currency-picker-sheet"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceCard,
  FinanceCategory,
  FinanceCategoryType,
  FinanceInstitution,
  FinanceMerchant,
} from "@/src/modules/finance/shared/types/entities.types"
import { MerchantPickerSheet } from "@/src/modules/finance/transactions/components/transaction-form/merchant-picker-sheet"
import { TransactionPlanningPickerSheet } from "@/src/modules/finance/transactions/components/transaction-form/transaction-planning-picker-sheet"
import type { TransactionPlanningState } from "@/src/modules/finance/transactions/hooks/form/use-transaction-planning"
import type { PlanningTarget } from "@/src/modules/finance/transactions/lib/transaction/planning/planning-link-compatibility"
import {
  transactionCategoryPickerHeader,
  transactionDestinationPickerHeader,
  type TransactionGuidedStep,
} from "@/src/modules/finance/transactions/lib/transaction/guided/guided-transaction-flow"
import type { MovementType } from "@/src/modules/finance/transactions/lib/transaction/transaction-form-values"

export type TransactionFormPicker =
  "none" | "category" | "currency" | "destination" | "merchant" | "planning"

type TransactionFormSheetsProps = {
  picker: TransactionFormPicker
  closeHandlerFor: (picker: TransactionFormPicker) => (isOpen: boolean) => void
  categories: FinanceCategory[]
  categoryType: FinanceCategoryType
  currency: string
  defaultCurrency: string
  institutions: FinanceInstitution[]
  accounts: FinanceAccount[]
  cards: FinanceCard[]
  display: FinanceMoneyDisplay
  planning: TransactionPlanningState
  isEdit: boolean
  guidedStep: TransactionGuidedStep
  type: MovementType
  selectedMerchantId: string | null
  onSelectCategory: (categoryId: string) => void
  onSelectCurrency: (currency: string) => void
  onSelectDestination: (destination: string) => void
  onSelectMerchant: (merchant: FinanceMerchant) => void
  onSelectPlanning: (target: PlanningTarget) => void
}

export function TransactionFormSheets({
  picker,
  closeHandlerFor,
  categories,
  categoryType,
  currency,
  defaultCurrency,
  institutions,
  accounts,
  cards,
  display,
  planning,
  isEdit,
  guidedStep,
  type,
  selectedMerchantId,
  onSelectCategory,
  onSelectCurrency,
  onSelectDestination,
  onSelectMerchant,
  onSelectPlanning,
}: TransactionFormSheetsProps) {
  const isIncome = categoryType === "INCOME"
  const categoryHeader = transactionCategoryPickerHeader({ isEdit, guidedStep })
  const destinationHeader = transactionDestinationPickerHeader({
    isEdit,
    guidedStep,
    type,
  })
  return (
    <>
      <CategoryPickerSheet
        open={picker === "category"}
        onOpenChange={closeHandlerFor("category")}
        categories={categories}
        categoryType={categoryType}
        title={categoryHeader.title}
        description={categoryHeader.description}
        onSelect={onSelectCategory}
      />

      <FinanceCurrencyPickerSheet
        open={picker === "currency"}
        onOpenChange={closeHandlerFor("currency")}
        value={currency || defaultCurrency}
        onSelect={onSelectCurrency}
      />

      <DestinationPickerSheet
        open={picker === "destination"}
        onOpenChange={closeHandlerFor("destination")}
        institutions={institutions}
        accounts={accounts}
        cards={cards}
        accountsOnly={isIncome}
        display={{ ...display, currency: currency || display.currency }}
        title={destinationHeader.title}
        description={destinationHeader.description}
        onSelect={onSelectDestination}
      />

      <MerchantPickerSheet
        open={picker === "merchant"}
        onOpenChange={closeHandlerFor("merchant")}
        kind={isIncome ? "ORIGIN" : "MERCHANT"}
        display={display}
        selectedId={selectedMerchantId}
        onSelect={onSelectMerchant}
        onCreated={onSelectMerchant}
      />

      <TransactionPlanningPickerSheet
        open={picker === "planning"}
        onOpenChange={closeHandlerFor("planning")}
        targets={planning.targets}
        selected={planning.selected}
        display={display}
        onSelect={onSelectPlanning}
      />
    </>
  )
}
