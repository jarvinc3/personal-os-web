"use client"

import { LandmarkIcon, NotebookPenIcon } from "lucide-react"
import { Controller } from "react-hook-form"

import { DestinationTrigger } from "@/src/modules/finance/shared/components/pickers/destination-trigger"
import { CATALOG_NONE } from "@/src/modules/finance/shared/constants/catalog"
import { encodeLedgerTarget } from "@/src/modules/finance/shared/lib/ledger/ledger-payloads"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceAccount } from "@/src/modules/finance/shared/types/entities.types"
import type { LoanWizardStepForm } from "@/src/modules/finance/loans/components/loan-wizard-steps/loan-wizard-step-form"
import { SummarySection } from "@/src/shared/components/data-display/summary"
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

export function LoanWizardRouteFields({
  control,
  errors,
  accounts,
  display,
  currency,
  onPickAccount,
  onPickDisbursement,
}: LoanWizardStepForm & {
  accounts: readonly FinanceAccount[]
  display: FinanceMoneyDisplay
  currency: string
  onPickAccount: () => void
  onPickDisbursement: () => void
}) {
  return (
    <>
      <SummarySection title="Ruta" icon={LandmarkIcon}>
        <Controller
          control={control}
          name="name"
          render={({ field }) => (
            <Field
              data-invalid={errors.name ? true : undefined}
              className="gap-0.5"
            >
              <FieldLabel
                htmlFor="wizard-name"
                className="pl-2 text-sm text-muted-foreground"
              >
                Nombre (opcional)
              </FieldLabel>
              <InputGroup className="h-10 overflow-hidden px-1">
                <InputGroupAddon align="inline-start">
                  <NotebookPenIcon className="text-muted-foreground" />
                </InputGroupAddon>
                <InputGroupInput
                  id="wizard-name"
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
          name="accountId"
          render={({ field }) => (
            <Field className="gap-1">
              <FieldLabel className="text-sm text-muted-foreground">
                Se paga desde (opcional)
              </FieldLabel>
              <DestinationTrigger
                destination={
                  field.value && field.value !== CATALOG_NONE
                    ? encodeLedgerTarget("account", field.value)
                    : CATALOG_NONE
                }
                accounts={accounts.filter((account) => account.isActive)}
                cards={[]}
                display={display}
                placeholder="Sin cuenta de pago"
                onClick={onPickAccount}
              />
            </Field>
          )}
        />
        <Controller
          control={control}
          name="disbursementAccountId"
          render={({ field }) => (
            <Field className="gap-1">
              <FieldLabel className="text-sm text-muted-foreground">
                Entró en (opcional)
              </FieldLabel>
              <DestinationTrigger
                destination={
                  field.value && field.value !== CATALOG_NONE
                    ? encodeLedgerTarget("account", field.value)
                    : CATALOG_NONE
                }
                accounts={accounts.filter(
                  (account) => account.isActive && account.currency === currency
                )}
                cards={[]}
                display={display}
                placeholder="Sin cuenta de desembolso"
                onClick={onPickDisbursement}
              />
            </Field>
          )}
        />
        <FieldDescription className="text-xs">
          Si eliges dónde entró el dinero, el saldo de esa cuenta sube y no
          cuenta como ingreso.
        </FieldDescription>
      </SummarySection>
    </>
  )
}
