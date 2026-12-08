"use client"

import { NotebookPenIcon } from "lucide-react"
import { Controller } from "react-hook-form"

import { FinanceDateField } from "@/src/modules/finance/shared/components/forms/date-field"
import { DestinationTrigger } from "@/src/modules/finance/shared/components/pickers/destination-trigger"
import { CATALOG_NONE } from "@/src/modules/finance/shared/constants/catalog"
import { encodeLedgerTarget } from "@/src/modules/finance/shared/lib/ledger/ledger-payloads"
import type { SavingsGoalContributionState } from "@/src/modules/finance/savings-goals/hooks/use-savings-goal-contribution"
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

type ContributionFieldsProps = {
  state: SavingsGoalContributionState
}

export function ContributionFields({ state }: ContributionFieldsProps) {
  const { control, errors, display, isWithdrawal } = state

  return (
    <>
      <Controller
        control={control}
        name="accountId"
        render={({ field }) => (
          <Field className="gap-1">
            <FieldLabel className="text-sm text-muted-foreground">
              {isWithdrawal ? "Cuenta de destino" : "Cuenta de origen"}
            </FieldLabel>
            <DestinationTrigger
              destination={
                field.value
                  ? encodeLedgerTarget("account", field.value)
                  : CATALOG_NONE
              }
              accounts={state.activeAccounts}
              cards={[]}
              display={display}
              placeholder={
                isWithdrawal ? "Elige la cuenta que recibe" : "Elige la cuenta"
              }
              onClick={() => state.openPicker("account")}
            />
            {errors.accountId?.message ? (
              <FieldError>{errors.accountId.message}</FieldError>
            ) : null}
          </Field>
        )}
      />
      <Controller
        control={control}
        name="contributedAt"
        render={({ field }) => (
          <FinanceDateField
            label="Fecha"
            value={field.value}
            onChange={field.onChange}
            optional
          />
        )}
      />
      <Controller
        control={control}
        name="notes"
        render={({ field }) => (
          <Field
            data-invalid={errors.notes ? true : undefined}
            className="gap-0.5"
          >
            <FieldLabel
              htmlFor="contribution-notes"
              className="pl-2 text-sm text-muted-foreground"
            >
              Nota
            </FieldLabel>
            <InputGroup className="h-10 overflow-hidden px-1">
              <InputGroupAddon align="inline-start">
                <NotebookPenIcon className="text-muted-foreground" />
              </InputGroupAddon>
              <InputGroupInput
                id="contribution-notes"
                value={field.value}
                onChange={(event) => field.onChange(event.target.value)}
                onBlur={field.onBlur}
                aria-invalid={errors.notes ? true : undefined}
              />
            </InputGroup>
            {errors.notes?.message ? (
              <FieldError>{errors.notes.message}</FieldError>
            ) : null}
          </Field>
        )}
      />
      <FieldDescription className="text-xs">
        {isWithdrawal
          ? "El retiro mueve el dinero a la cuenta elegida. No cuenta como ingreso ni gasto."
          : "El origen es la cuenta de donde sale el dinero; la cuenta de la meta es donde queda apartado, y el aporte no lo gasta: sigue en su saldo."}
      </FieldDescription>
    </>
  )
}
