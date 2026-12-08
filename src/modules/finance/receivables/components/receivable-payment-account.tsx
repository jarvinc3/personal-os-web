"use client"

import { Controller, type Control, type FieldErrors } from "react-hook-form"

import type { ReceivablePaymentFormValues } from "@/src/modules/finance/receivables/lib/receivable-payment-form"
import { DestinationTrigger } from "@/src/modules/finance/shared/components/pickers/destination-trigger"
import { CATALOG_NONE } from "@/src/modules/finance/shared/constants/catalog"
import { encodeLedgerTarget } from "@/src/modules/finance/shared/lib/ledger/ledger-payloads"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceAccount } from "@/src/modules/finance/shared/types/entities.types"
import { Field, FieldError, FieldLabel } from "@/src/shared/components/ui/field"

type ReceivablePaymentAccountProps = {
  control: Control<ReceivablePaymentFormValues>
  errors: FieldErrors<ReceivablePaymentFormValues>
  accounts: FinanceAccount[]
  display: FinanceMoneyDisplay
  onOpen: () => void
}

export function ReceivablePaymentAccount({
  control,
  errors,
  accounts,
  display,
  onOpen,
}: ReceivablePaymentAccountProps) {
  return (
    <Controller
      control={control}
      name="accountId"
      render={({ field }) => (
        <Field className="gap-1">
          <FieldLabel className="text-sm text-muted-foreground">
            Cuenta donde entró el dinero
          </FieldLabel>
          <DestinationTrigger
            destination={
              field.value
                ? encodeLedgerTarget("account", field.value)
                : CATALOG_NONE
            }
            accounts={accounts}
            cards={[]}
            display={display}
            onClick={onOpen}
          />
          {errors.accountId?.message ? (
            <FieldError>{errors.accountId.message}</FieldError>
          ) : null}
        </Field>
      )}
    />
  )
}
