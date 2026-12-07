"use client"

import { RepeatIcon, TagIcon } from "lucide-react"
import { Controller, type Control, type FieldErrors } from "react-hook-form"

import { FinanceMoneyField } from "@/src/modules/finance/shared/components/forms/money-field"
import type { FinanceAmountEntryMode } from "@/src/modules/finance/shared/hooks/money/use-finance-amount-entry"
import {
  BILLING_CYCLE_OPTIONS,
  type SubscriptionFormValues,
} from "@/src/modules/finance/subscriptions/lib/subscription-form"
import { Field, FieldError, FieldLabel } from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/src/shared/components/ui/toggle-group"

export function SubscriptionChargeFields({
  control,
  errors,
  currency,
  defaultCurrency,
  isPending,
  amountEntry,
  onEntryModeChange,
  onPickCurrency,
}: {
  control: Control<SubscriptionFormValues>
  errors: FieldErrors<SubscriptionFormValues>
  currency: string
  defaultCurrency: string
  isPending: boolean
  amountEntry: FinanceAmountEntryMode
  onEntryModeChange: (mode: FinanceAmountEntryMode) => void
  onPickCurrency: () => void
}) {
  return (
    <>
      <Controller
        control={control}
        name="name"
        render={({ field }) => (
          <Field
            data-invalid={errors.name ? true : undefined}
            className="gap-0.5"
          >
            <FieldLabel
              htmlFor="subscription-name"
              className="pl-2 text-sm text-muted-foreground"
            >
              Nombre
            </FieldLabel>
            <InputGroup className="h-10 overflow-hidden px-1">
              <InputGroupAddon align="inline-start">
                <TagIcon className="text-muted-foreground" />
              </InputGroupAddon>
              <InputGroupInput
                id="subscription-name"
                value={field.value}
                onChange={(event) => field.onChange(event.target.value)}
                onBlur={field.onBlur}
                aria-invalid={errors.name ? true : undefined}
              />
            </InputGroup>
            {errors.name?.message ? (
              <FieldError>{errors.name.message}</FieldError>
            ) : null}
          </Field>
        )}
      />
      <Controller
        control={control}
        name="amount"
        render={({ field }) => (
          <FinanceMoneyField
            calculatorKey="subscription-amount"
            amount={field.value}
            onAmountChange={field.onChange}
            onAmountCommit={field.onChange}
            amountError={errors.amount?.message}
            currency={currency || defaultCurrency}
            currencyError={errors.currency?.message}
            onCurrencyPress={onPickCurrency}
            disabled={isPending}
            entryMode={amountEntry}
            onEntryModeChange={onEntryModeChange}
          />
        )}
      />
    </>
  )
}

export function SubscriptionBillingFields({
  control,
}: {
  control: Control<SubscriptionFormValues>
}) {
  return (
    <>
      <Controller
        control={control}
        name="billingCycle"
        render={({ field }) => (
          <Field className="gap-1">
            <FieldLabel>Ciclo</FieldLabel>
            <ToggleGroup
              value={[field.value]}
              onValueChange={(next) => {
                if (next.length > 0) {
                  field.onChange(next[0])
                }
              }}
              variant="outline"
              size="sm"
              aria-label="Ciclo"
            >
              {BILLING_CYCLE_OPTIONS.map((option) => (
                <ToggleGroupItem
                  key={option.value}
                  value={option.value}
                  className="rounded-full"
                >
                  {option.label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </Field>
        )}
      />
      <Controller
        control={control}
        name="billingInterval"
        render={({ field, fieldState }) => (
          <Field
            data-invalid={fieldState.error ? true : undefined}
            className="gap-0.5"
          >
            <FieldLabel
              htmlFor="subscription-interval"
              className="pl-2 text-sm text-muted-foreground"
            >
              Cada cuántos ciclos
            </FieldLabel>
            <InputGroup className="h-10 overflow-hidden px-1">
              <InputGroupAddon align="inline-start">
                <RepeatIcon className="text-muted-foreground" />
              </InputGroupAddon>
              <InputGroupInput
                id="subscription-interval"
                value={field.value}
                onChange={(event) => field.onChange(event.target.value)}
                aria-invalid={fieldState.error ? true : undefined}
              />
            </InputGroup>
            {fieldState.error ? (
              <FieldError>{fieldState.error.message}</FieldError>
            ) : null}
          </Field>
        )}
      />
    </>
  )
}
