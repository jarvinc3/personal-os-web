"use client"

import { ArrowDownCircleIcon } from "lucide-react"
import { Controller } from "react-hook-form"

import { CategoryTrigger } from "@/src/modules/finance/shared/components/pickers/category-trigger"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { TransactionAmountField } from "@/src/modules/finance/transactions/components/transaction-form/transaction-amount-field"
import { TransactionDestinationField } from "@/src/modules/finance/transactions/components/transaction-form/transaction-destination-field"
import { TransactionMerchantField } from "@/src/modules/finance/transactions/components/transaction-form/transaction-merchant-field"
import { TransactionPlanningField } from "@/src/modules/finance/transactions/components/transaction-form/transaction-planning-field"
import { LedgerDateStatusField } from "@/src/modules/finance/transactions/components/transactions-list/ledger-date-status-field"
import type { TransactionFormState } from "@/src/modules/finance/transactions/hooks/use-transaction-form"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Field, FieldLabel } from "@/src/shared/components/ui/field"

type TransactionMovementFieldsProps = {
  form: TransactionFormState
  display: FinanceMoneyDisplay
  defaultCurrency: string
}

export function TransactionMovementFields({
  form,
  display,
  defaultCurrency,
}: TransactionMovementFieldsProps) {
  const { fields, queries } = form
  return (
    <SummarySection title="Movimiento" icon={ArrowDownCircleIcon}>
      <Field className="gap-1">
        <FieldLabel className="text-sm text-muted-foreground">
          Categoría
        </FieldLabel>
        <CategoryTrigger
          category={fields.selectedCategory}
          onClick={() => fields.openPicker("category")}
        />
      </Field>

      <TransactionAmountField
        control={fields.control}
        errors={fields.errors}
        currency={fields.currency}
        defaultCurrency={defaultCurrency}
        locked={fields.locked}
        entryMode={fields.amountEntry}
        onEntryModeChange={fields.setAmountEntry}
        amountRef={form.navigation.amountFieldRef}
        onCommit={() => {
          void fields.trigger("amount")
          form.navigation.finishGuidedFlow()
        }}
        onBlur={form.navigation.finishGuidedFlow}
        onCurrencyPress={() => fields.openPicker("currency")}
      />

      <TransactionDestinationField
        destination={fields.destination}
        label={fields.type === "CREDIT" ? "Destino" : "Desde"}
        accounts={queries.accounts}
        cards={queries.cards}
        display={display}
        disabled={!queries.hasTargets || fields.locked}
        error={fields.errors.destination?.message}
        onOpen={() => fields.openPicker("destination")}
      />

      <Controller
        control={fields.control}
        name="transactionDate"
        render={({ field }) => (
          <Controller
            control={fields.control}
            name="status"
            render={({ field: statusField }) => (
              <LedgerDateStatusField
                date={{
                  value: field.value,
                  error: fields.errors.transactionDate?.message,
                  disabled: fields.locked,
                  onChange: field.onChange,
                }}
                status={{
                  value: statusField.value,
                  label: fields.type === "CREDIT" ? "Recibido" : "Pagado",
                  switchId: fields.statusSwitchId,
                  disabled: fields.locked,
                  onChange: (value) => {
                    statusField.onChange(value)
                    if (value !== "CONFIRMED") {
                      form.planning.clear()
                    }
                  },
                }}
              />
            )}
          />
        )}
      />

      <TransactionMerchantField
        control={fields.control}
        errors={fields.errors}
        type={fields.type}
        display={display}
        categories={queries.categories}
        selectedMerchant={fields.selectedMerchant}
        fallbackName={fields.merchantFallbackName}
        fallbackLogoUrl={fields.merchantFallbackLogoUrl}
        onOpenPicker={() => fields.openPicker("merchant")}
      />

      {fields.isEdit ? null : (
        <TransactionPlanningField
          selectedLabel={form.planning.selected?.label ?? null}
          canOpen={form.planning.canOpen}
          reason={form.planning.reason}
          isSelectionCompatible={form.planning.isSelectionCompatible}
          onOpen={() => fields.openPicker("planning")}
          onClear={form.planning.clear}
        />
      )}
    </SummarySection>
  )
}
