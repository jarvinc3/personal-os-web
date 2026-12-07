"use client"

import { LandmarkIcon, NotebookPenIcon } from "lucide-react"
import { Controller, type Control, type FieldErrors } from "react-hook-form"

import { DestinationTrigger } from "@/src/modules/finance/shared/components/pickers/destination-trigger"
import { InstitutionTrigger } from "@/src/modules/finance/shared/components/pickers/institution-picker"
import { CATALOG_NONE } from "@/src/modules/finance/shared/constants/catalog"
import { encodeLedgerTarget } from "@/src/modules/finance/shared/lib/ledger/ledger-payloads"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceInstitution,
} from "@/src/modules/finance/shared/types/entities.types"
import type { LoanFormValues } from "@/src/modules/finance/loans/lib/loan-form"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Field, FieldError, FieldLabel } from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"

type LoanEditIdentityFieldsProps = {
  control: Control<LoanFormValues>
  errors: FieldErrors<LoanFormValues>
  display: FinanceMoneyDisplay
  selectedInstitution: FinanceInstitution | null
  institutionAccounts: FinanceAccount[]
  openPicker: (picker: "institution" | "account") => void
}

export function LoanEditIdentityFields({
  control,
  errors,
  display,
  selectedInstitution,
  institutionAccounts,
  openPicker,
}: LoanEditIdentityFieldsProps) {
  return (
    <SummarySection title="Préstamo" icon={LandmarkIcon}>
      <Controller
        control={control}
        name="name"
        render={({ field }) => (
          <Field
            data-invalid={errors.name ? true : undefined}
            className="gap-0.5"
          >
            <FieldLabel
              htmlFor="loan-name"
              className="pl-2 text-sm text-muted-foreground"
            >
              Nombre (opcional)
            </FieldLabel>
            <InputGroup className="h-10 overflow-hidden px-1">
              <InputGroupAddon align="inline-start">
                <NotebookPenIcon className="text-muted-foreground" />
              </InputGroupAddon>
              <InputGroupInput
                id="loan-name"
                value={field.value}
                onChange={(event) => field.onChange(event.target.value)}
                onBlur={field.onBlur}
                placeholder="Carro"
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
        name="lenderName"
        render={({ field }) => (
          <Field
            data-invalid={errors.lenderName ? true : undefined}
            className="gap-0.5"
          >
            <FieldLabel
              htmlFor="loan-lender"
              className="pl-2 text-sm text-muted-foreground"
            >
              Prestamista
            </FieldLabel>
            <InputGroup className="h-10 overflow-hidden px-1">
              <InputGroupAddon align="inline-start">
                <LandmarkIcon className="text-muted-foreground" />
              </InputGroupAddon>
              <InputGroupInput
                id="loan-lender"
                value={field.value}
                onChange={(event) => field.onChange(event.target.value)}
                onBlur={field.onBlur}
                placeholder="Banco Popular"
                aria-invalid={errors.lenderName ? true : undefined}
              />
            </InputGroup>
            {errors.lenderName?.message ? (
              <FieldError>{errors.lenderName.message}</FieldError>
            ) : null}
          </Field>
        )}
      />
      <Field className="gap-1">
        <FieldLabel className="text-sm text-muted-foreground">
          Institución (opcional)
        </FieldLabel>
        <InstitutionTrigger
          institution={selectedInstitution}
          placeholder="Prestamista externo"
          onClick={() => openPicker("institution")}
        />
      </Field>
      <Controller
        control={control}
        name="accountId"
        render={({ field }) => (
          <Field className="gap-1">
            <FieldLabel className="text-sm text-muted-foreground">
              Cuenta de pago (opcional)
            </FieldLabel>
            <DestinationTrigger
              destination={
                field.value && field.value !== CATALOG_NONE
                  ? encodeLedgerTarget("account", field.value)
                  : CATALOG_NONE
              }
              accounts={institutionAccounts}
              cards={[]}
              display={display}
              placeholder="Sin cuenta de pago"
              onClick={() => openPicker("account")}
            />
          </Field>
        )}
      />
    </SummarySection>
  )
}
