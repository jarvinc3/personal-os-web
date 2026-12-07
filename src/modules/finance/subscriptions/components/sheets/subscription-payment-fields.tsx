"use client"

import { CircleAlertIcon } from "lucide-react"
import { Controller, type Control, type FieldErrors } from "react-hook-form"

import { FinanceDateField } from "@/src/modules/finance/shared/components/forms/date-field"
import { DestinationTrigger } from "@/src/modules/finance/shared/components/pickers/destination-trigger"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { SubscriptionFormValues } from "@/src/modules/finance/subscriptions/lib/subscription-form"
import type {
  FinanceAccount,
  FinanceCard,
} from "@/src/modules/finance/shared/types/entities.types"
import { Field, FieldLabel } from "@/src/shared/components/ui/field"

export function SubscriptionPaymentFields({
  control,
  errors,
  destination,
  accounts,
  cards,
  display,
  isPending,
  hasPaymentMethod,
  onPickDestination,
}: {
  control: Control<SubscriptionFormValues>
  errors: FieldErrors<SubscriptionFormValues>
  destination: string
  accounts: FinanceAccount[]
  cards: FinanceCard[]
  display: FinanceMoneyDisplay
  isPending: boolean
  hasPaymentMethod: boolean
  onPickDestination: () => void
}) {
  return (
    <>
      <Controller
        control={control}
        name="anchorDate"
        render={({ field }) => (
          <FinanceDateField
            label="Primer cobro"
            value={field.value}
            onChange={field.onChange}
            error={errors.anchorDate?.message}
          />
        )}
      />
      <div className="flex flex-col gap-1">
        <Field className="gap-1">
          <FieldLabel className="text-sm text-muted-foreground">
            Cuenta o tarjeta
          </FieldLabel>
          <DestinationTrigger
            destination={destination}
            accounts={accounts}
            cards={cards}
            display={display}
            disabled={isPending}
            onClick={onPickDestination}
          />
        </Field>
        {hasPaymentMethod ? null : (
          <p className="flex items-start gap-1.5 text-xs text-amber-600 dark:text-amber-500">
            <CircleAlertIcon className="mt-px size-3.5 shrink-0" />
            Sin método de pago: registrar un pago no moverá ningún saldo.
          </p>
        )}
      </div>
    </>
  )
}
