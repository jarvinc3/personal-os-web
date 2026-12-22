"use client"

import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceCategoryType } from "@/src/modules/finance/shared/types/entities.types"
import { TransactionFormSheets } from "@/src/modules/finance/transactions/components/transaction-form/transaction-form-sheets"
import type { TransactionFormState } from "@/src/modules/finance/transactions/hooks/use-transaction-form"

export function TransactionFormSheetsFor({
  form,
  display,
  defaultCurrency,
  categoryType,
}: {
  form: TransactionFormState
  display: FinanceMoneyDisplay
  defaultCurrency: string
  categoryType: FinanceCategoryType
}) {
  const { fields, queries, navigation, planning } = form
  return (
    <TransactionFormSheets
      picker={fields.picker}
      closeHandlerFor={fields.closeHandlerFor}
      categories={queries.categories}
      categoryType={categoryType}
      currency={fields.currency}
      defaultCurrency={defaultCurrency}
      institutions={queries.institutions}
      accounts={queries.accounts}
      cards={queries.cards}
      display={display}
      planning={planning}
      isEdit={form.isEdit}
      guidedStep={navigation.guidedStep}
      type={fields.type}
      selectedMerchantId={fields.selectedMerchant?.id ?? null}
      onSelectCategory={(next) => {
        fields.setValue("categoryId", next)
        navigation.advanceToDestination()
      }}
      onSelectCurrency={(next) => fields.setValue("currency", next)}
      onSelectDestination={(next) => {
        planning.clear()
        fields.setValue("destination", next, { shouldValidate: true })
        navigation.advanceToAmount()
      }}
      onSelectMerchant={(merchant) => {
        fields.applyMerchantSelection(merchant)
      }}
      onSelectPlanning={(target) => planning.select(target)}
    />
  )
}
