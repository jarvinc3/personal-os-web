"use client"

import { HashIcon } from "lucide-react"
import { Controller, type Control, type FieldErrors } from "react-hook-form"

import { InstitutionTrigger } from "@/src/modules/finance/shared/components/pickers/institution-picker"
import type {
  FinanceAccount,
  FinanceInstitution,
} from "@/src/modules/finance/shared/types/entities.types"
import type { AccountFormValues } from "@/src/modules/finance/catalog/lib/account-form"
import { accountNumberPolicy } from "@/src/modules/finance/shared/lib/accounts/account-number-policy"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"
import { AccountSheetDefaultAccountField } from "@/src/modules/finance/catalog/components/account-sheet-default-account-field"

function accountNumberPlaceholder({
  isEdit,
  lastFour,
  isReference,
}: {
  isEdit: boolean
  lastFour: string | null
  isReference: boolean
}): string {
  if (isEdit && lastFour) {
    return `Deja vacío para conservar •••• ${lastFour}`
  }
  if (isReference) {
    return "Ej. 0016"
  }
  return "0123456789"
}

export function AccountSheetBankFields({
  control,
  errors,
  account,
  accountType,
  isEdit,
  lastFourOnly,
  hasInstitutions,
  selectedInstitution,
  onPickInstitution,
}: {
  control: Control<AccountFormValues>
  errors: FieldErrors<AccountFormValues>
  account: FinanceAccount | null
  accountType: AccountFormValues["type"]
  isEdit: boolean
  lastFourOnly: boolean
  hasInstitutions: boolean
  selectedInstitution: FinanceInstitution | null
  onPickInstitution: () => void
}) {
  if (accountType === "CASH") {
    return null
  }

  const policy = accountNumberPolicy({
    accountType,
    institutionType: selectedInstitution?.type ?? null,
  })
  const numberPlaceholder = accountNumberPlaceholder({
    isEdit,
    lastFour: account?.accountNumberLast4 ?? null,
    isReference: policy.isReference,
  })
  const showLastFourHint = lastFourOnly && !isEdit
  const showOptionalHint =
    !showLastFourHint && !isEdit && !policy.requiredOnCreate

  return (
    <>
      <Field className="gap-1">
        <FieldLabel className="text-sm text-muted-foreground">
          Institución
        </FieldLabel>
        <InstitutionTrigger
          institution={selectedInstitution}
          placeholder={
            hasInstitutions ? "Elige la institución" : "Crear institución"
          }
          onClick={onPickInstitution}
        />
        {hasInstitutions ? null : (
          <FieldDescription className="text-xs">
            Aún no tienes instituciones. Crea una para guardar la cuenta.
          </FieldDescription>
        )}
        {errors.institutionId?.message ? (
          <FieldError>{errors.institutionId.message}</FieldError>
        ) : null}
      </Field>
      <Controller
        control={control}
        name="accountNumber"
        render={({ field }) => (
          <Field
            data-invalid={errors.accountNumber ? true : undefined}
            className="gap-0.5"
          >
            <FieldLabel
              htmlFor="account-number"
              className="pl-2 text-sm text-muted-foreground"
            >
              {policy.label}
            </FieldLabel>
            <InputGroup className="h-10 overflow-hidden px-1">
              <InputGroupAddon align="inline-start">
                <HashIcon className="text-muted-foreground" />
              </InputGroupAddon>
              <InputGroupInput
                id="account-number"
                value={field.value}
                onChange={(event) => field.onChange(event.target.value)}
                onBlur={field.onBlur}
                placeholder={numberPlaceholder}
                aria-invalid={errors.accountNumber ? true : undefined}
              />
            </InputGroup>
            {showLastFourHint ? (
              <FieldDescription>
                Basta con los últimos 4 dígitos; el número completo es opcional.
              </FieldDescription>
            ) : null}
            {showOptionalHint ? (
              <FieldDescription>{policy.optionalDescription}</FieldDescription>
            ) : null}
            {errors.accountNumber?.message ? (
              <FieldError>{errors.accountNumber.message}</FieldError>
            ) : null}
          </Field>
        )}
      />
      <AccountSheetDefaultAccountField control={control} />
    </>
  )
}
