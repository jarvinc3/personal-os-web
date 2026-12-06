import type { UseFormReturn } from "react-hook-form"
import { Controller } from "react-hook-form"

import { FinanceMoneyField } from "@/src/modules/finance"
import type { ReviewFormValues } from "@/src/modules/intelligence/lib/review/review-labels"
import { Field, FieldError, FieldLabel } from "@/src/shared/components/ui/field"
import { Input } from "@/src/shared/components/ui/input"
import { Building2, Coins, Hash } from "lucide-react"

import { ReviewTransactionDateField } from "./review-transaction-date-field"
import { ReviewTransactionDirectionField } from "./review-transaction-direction-field"
import { ReviewTransactionKindField } from "./review-transaction-kind-field"

type ReviewTransactionFieldsProps = {
  fieldId: string
  semanticType: string
  values: Partial<ReviewFormValues>
  form: UseFormReturn<ReviewFormValues>
}

export function ReviewTransactionFields({
  fieldId,
  semanticType,
  values,
  form,
}: ReviewTransactionFieldsProps) {
  const {
    control,
    register,
    setValue,
    trigger,
    formState: { errors },
  } = form

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {semanticType === "FIN_TRANSACTION" ? (
        <ReviewTransactionKindField
          fieldId={fieldId}
          value={values.kind ?? ""}
          error={errors.kind?.message}
          onChange={(kind) =>
            setValue("kind", kind, {
              shouldDirty: true,
              shouldValidate: true,
            })
          }
        />
      ) : null}
      <Controller
        control={control}
        name="amount"
        render={({ field }) => (
          <FinanceMoneyField
            variant="compact"
            calculatorKey="review-amount"
            label="Monto (opcional)"
            amount={field.value}
            onAmountChange={field.onChange}
            onAmountCommit={(next) => {
              field.onChange(next)
              void trigger("amount")
            }}
            onAmountBlur={field.onBlur}
            amountError={errors.amount?.message}
            currency={values.currency ?? ""}
          />
        )}
      />
      <Field>
        <FieldLabel htmlFor={`currency-${fieldId}`}>
          <Coins data-icon="inline-start" className="size-4" /> Moneda
          (opcional)
        </FieldLabel>
        <Input
          id={`currency-${fieldId}`}
          maxLength={3}
          placeholder="DOP"
          {...register("currency", {
            onChange: (event) =>
              setValue("currency", event.target.value.toUpperCase()),
          })}
        />
        {errors.currency?.message ? (
          <FieldError>{errors.currency.message}</FieldError>
        ) : null}
      </Field>
      <ReviewTransactionDateField
        value={values.transactionDate ?? ""}
        onChange={(next) =>
          setValue("transactionDate", next, { shouldDirty: true })
        }
        onClear={() => setValue("transactionDate", "", { shouldDirty: true })}
      />
      <ReviewTransactionDirectionField
        fieldId={fieldId}
        value={values.direction ?? ""}
        onChange={(direction) =>
          setValue("direction", direction, { shouldDirty: true })
        }
      />
      <Field>
        <FieldLabel htmlFor={`merchant-${fieldId}`}>
          <Building2 className="size-4" aria-hidden="true" /> Comercio
          (opcional)
        </FieldLabel>
        <Input id={`merchant-${fieldId}`} {...register("merchant")} />
      </Field>
      <Field>
        <FieldLabel htmlFor={`bank-reference-${fieldId}`}>
          <Hash className="size-4" aria-hidden="true" /> Referencia bancaria
          (opcional)
        </FieldLabel>
        <Input
          id={`bank-reference-${fieldId}`}
          {...register("bankReference")}
        />
      </Field>
      <Field>
        <FieldLabel htmlFor={`last4-${fieldId}`}>
          <Hash className="size-4" aria-hidden="true" /> Últimos 4 dígitos
          (opcional)
        </FieldLabel>
        <Input
          id={`last4-${fieldId}`}
          inputMode="numeric"
          maxLength={4}
          {...register("last4")}
        />
        {errors.last4?.message ? (
          <FieldError>{errors.last4.message}</FieldError>
        ) : null}
      </Field>
    </div>
  )
}
