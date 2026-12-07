"use client"

import { LandmarkIcon } from "lucide-react"
import {
  Controller,
  type Control,
  type FieldErrors,
  type UseFormTrigger,
} from "react-hook-form"

import type { AccountFormValues } from "@/src/modules/finance/catalog/lib/account-form"
import { AccountSheetBankFields } from "@/src/modules/finance/catalog/components/account-sheet-bank-fields"
import { AccountSheetOpeningBalance } from "@/src/modules/finance/catalog/components/account-sheet-opening-balance"
import { FinanceToggleField } from "@/src/modules/finance/shared/components/forms/toggle-field"
import { AccountProductRow } from "@/src/modules/finance/shared/components/product-rows/account-product-row"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceInstitution,
} from "@/src/modules/finance/shared/types/entities.types"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Field, FieldError, FieldLabel } from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"

type AccountSheetFieldsProps = {
  control: Control<AccountFormValues>
  errors: FieldErrors<AccountFormValues>
  trigger: UseFormTrigger<AccountFormValues>
  account: FinanceAccount | null
  previewAccount: FinanceAccount
  display: FinanceMoneyDisplay
  typeOptions: { value: AccountFormValues["type"]; label: string }[]
  accountType: AccountFormValues["type"]
  accountCurrency: string
  defaultCurrency: string
  lockType: boolean
  isEdit: boolean
  lastFourOnly: boolean
  hasInstitutions: boolean
  selectedInstitution: FinanceInstitution | null
  onChangeType: (type: AccountFormValues["type"]) => void
  onPickInstitution: () => void
  onPickCurrency: () => void
}

export function AccountSheetFields({
  control,
  errors,
  trigger,
  account,
  previewAccount,
  display,
  typeOptions,
  accountType,
  accountCurrency,
  defaultCurrency,
  lockType,
  isEdit,
  lastFourOnly,
  hasInstitutions,
  selectedInstitution,
  onChangeType,
  onPickInstitution,
  onPickCurrency,
}: AccountSheetFieldsProps) {
  return (
    <SummarySection title="Cuenta" icon={LandmarkIcon}>
      <AccountProductRow account={previewAccount} display={display} />
      <Controller
        control={control}
        name="name"
        render={({ field }) => (
          <Field
            data-invalid={errors.name ? true : undefined}
            className="gap-0.5"
          >
            <FieldLabel
              htmlFor="account-name"
              className="pl-2 text-sm text-muted-foreground"
            >
              Nombre
            </FieldLabel>
            <InputGroup className="h-10 overflow-hidden px-1">
              <InputGroupAddon align="inline-start">
                <LandmarkIcon className="text-muted-foreground" />
              </InputGroupAddon>
              <InputGroupInput
                id="account-name"
                value={field.value}
                onChange={(event) => field.onChange(event.target.value)}
                onBlur={field.onBlur}
                placeholder="Cuenta nómina"
                aria-invalid={errors.name ? true : undefined}
              />
            </InputGroup>
            {errors.name?.message ? (
              <FieldError>{errors.name.message}</FieldError>
            ) : null}
          </Field>
        )}
      />
      {lockType ? null : (
        <Controller
          control={control}
          name="type"
          render={({ field }) => (
            <FinanceToggleField
              label="Tipo"
              options={typeOptions}
              value={field.value}
              onChange={onChangeType}
            />
          )}
        />
      )}
      <AccountSheetBankFields
        control={control}
        errors={errors}
        account={account}
        accountType={accountType}
        isEdit={isEdit}
        lastFourOnly={lastFourOnly}
        hasInstitutions={hasInstitutions}
        selectedInstitution={selectedInstitution}
        onPickInstitution={onPickInstitution}
      />
      {isEdit ? null : (
        <AccountSheetOpeningBalance
          control={control}
          errors={errors}
          trigger={trigger}
          currency={accountCurrency || defaultCurrency}
          onPickCurrency={onPickCurrency}
        />
      )}
    </SummarySection>
  )
}
