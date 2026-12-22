"use client"

import { SaveIcon } from "lucide-react"

import { TransactionDetailsSection } from "@/src/modules/finance/transactions/components/transaction-form/transaction-form-details"
import { TransactionFormDialogs } from "@/src/modules/finance/transactions/components/transaction-form/transaction-form-dialogs"
import { TransactionFormHeader } from "@/src/modules/finance/transactions/components/transaction-form/transaction-form-header"
import { TransactionMovementFields } from "@/src/modules/finance/transactions/components/transaction-form/transaction-form-movement-fields"
import { TransactionFormSheetsFor } from "@/src/modules/finance/transactions/components/transaction-form/transaction-form-sheets-for"
import { useTransactionForm } from "@/src/modules/finance/transactions/hooks/use-transaction-form"
import { useTransactionFormSubmit } from "@/src/modules/finance/transactions/hooks/use-transaction-form-submit"
import type { TransactionPrefill } from "@/src/modules/finance/transactions/lib/transaction/transaction-prefill"
import type { MovementType } from "@/src/modules/finance/transactions/lib/transaction/transaction-form-values"
import {
  canSubmitTransaction,
  transactionCta,
} from "@/src/modules/finance/transactions/lib/transaction-submit-rules"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import { resolveCategoryType } from "@/src/modules/finance/transactions/lib/transaction-submit-rules"
import { FormShell } from "@/src/shared/components/forms/form-shell"

export function TransactionForm({
  mode,
  initialType,
  initialDestination = null,
  initialPrefill,
  transaction,
  defaultCurrency,
  defaultAccountId = null,
  enabled,
  display,
  onTypeChange,
  onDone,
}: {
  mode: "create" | "edit"
  initialType: MovementType
  initialDestination?: string | null
  initialPrefill?: TransactionPrefill
  transaction: FinanceTransaction | null
  defaultCurrency: string
  defaultAccountId?: string | null
  enabled: boolean
  display: FinanceMoneyDisplay
  onTypeChange?: (type: MovementType) => void
  onDone: () => void
}) {
  const form = useTransactionForm({
    mode,
    initialType,
    initialDestination,
    initialPrefill,
    transaction,
    defaultCurrency,
    defaultAccountId,
    enabled,
  })
  const { queries, fields, planning, isEdit, isTransferLeg, isCardPayment } =
    form
  const submit = useTransactionFormSubmit({
    transaction,
    isEdit,
    metadataOnly: fields.metadataOnly,
    isTransferLeg: isTransferLeg || isCardPayment,
    accounts: queries.accounts,
    display,
    timeZone: fields.timeZone,
    budgetStatus: queries.budgetStatusQuery,
    planningLink: planning.link,
    planningLinkIsValid: planning.isSelectionCompatible,
    onDone,
    handleSubmit: fields.handleSubmit,
  })
  const blockedEditMessage = isCardPayment
    ? "Los pagos de tarjeta todavía no se editan desde aquí."
    : "Las transferencias no se editan por pierna. Elimínalas o confírmalas desde el detalle."
  if (isTransferLeg || isCardPayment) {
    return <p className="text-sm text-muted-foreground">{blockedEditMessage}</p>
  }
  const categoryType = resolveCategoryType(fields.type)
  const canSave = canSubmitTransaction({
    isSubmitting: submit.isSubmitting,
    formIsValid: fields.formIsValid,
    isEdit,
    targetsReady: queries.targetsReady,
    hasTargets: queries.hasTargets,
    planningValid: planning.isSelectionCompatible,
  })
  return (
    <>
      <FormShell
        onSubmit={submit.onSubmit}
        submitLabel={transactionCta({ isEdit, type: fields.type })}
        submitIcon={SaveIcon}
        isSubmitting={submit.isSubmitting}
        submitDisabled={!canSave || fields.readOnly}
      >
        <TransactionFormHeader
          control={fields.control}
          locked={fields.locked}
          readOnly={fields.readOnly}
          onTypeChange={onTypeChange}
          onClearIncompatibleCategory={(next) => {
            fields.clearIncompatibleCategory(next)
            planning.clear()
          }}
        />
        <TransactionMovementFields
          form={form}
          display={display}
          defaultCurrency={defaultCurrency}
        />
        <TransactionDetailsSection
          control={fields.control}
          openByDefault={isEdit}
        />
        {!queries.hasTargets &&
        !queries.accountsQuery.isPending &&
        !queries.cardsQuery.isPending ? (
          <p className="text-sm text-muted-foreground">
            Crea una cuenta o tarjeta para poder guardar el movimiento.
          </p>
        ) : null}
      </FormShell>
      <TransactionFormSheetsFor
        form={form}
        display={display}
        defaultCurrency={defaultCurrency}
        categoryType={categoryType}
      />
      <TransactionFormDialogs
        display={display}
        overdraftConfirmLabel={isEdit ? "Guardar" : "Registrar"}
        submit={submit}
      />
    </>
  )
}
