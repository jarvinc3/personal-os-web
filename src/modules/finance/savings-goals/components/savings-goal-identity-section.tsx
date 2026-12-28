"use client"

import { PiggyBankIcon, PlusIcon, TargetIcon } from "lucide-react"
import { Controller } from "react-hook-form"

import { formatCalendarDate } from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import { DestinationTrigger } from "@/src/modules/finance/shared/components/pickers/destination-trigger"
import { CATALOG_NONE } from "@/src/modules/finance/shared/constants/catalog"
import { FinanceToggleField } from "@/src/modules/finance/shared/components/forms/toggle-field"
import { encodeLedgerTarget } from "@/src/modules/finance/shared/lib/ledger/ledger-payloads"
import type { FinanceSavingsGoalMode } from "@/src/modules/finance/shared/types/entities.types"
import type { SavingsGoalSheetState } from "@/src/modules/finance/savings-goals/hooks/use-savings-goal-sheet"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Button } from "@/src/shared/components/ui/button"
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

type SavingsGoalIdentitySectionProps = {
  state: SavingsGoalSheetState
}

const MODE_OPTIONS: readonly {
  value: FinanceSavingsGoalMode
  label: string
}[] = [
  { value: "EARMARK", label: "Apartado" },
  { value: "DEDICATED", label: "Dedicada" },
]

function modeDescription({
  isEdit,
  isDedicated,
}: {
  isEdit: boolean
  isDedicated: boolean
}): string {
  if (isEdit) {
    return "El modo de una meta no se cambia. Para cambiarlo, elimínala y crea una nueva."
  }
  if (isDedicated) {
    return "La cuenta completa es la meta y su saldo marca el progreso."
  }
  return "El dinero apartado sigue en una cuenta compartida."
}

export function SavingsGoalIdentitySection({
  state,
}: SavingsGoalIdentitySectionProps) {
  const { control, errors, display, goal } = state

  return (
    <SummarySection title="Meta de ahorro" icon={PiggyBankIcon}>
      {goal ? (
        <FieldDescription className="text-xs">
          {goal.isCompleted ? "Completada" : "En curso"}
          {goal.isCompleted && goal.completedAt
            ? ` · ${formatCalendarDate(goal.completedAt, display.locale)}`
            : ""}
        </FieldDescription>
      ) : null}
      <Controller
        control={control}
        name="name"
        render={({ field }) => (
          <Field
            data-invalid={errors.name ? true : undefined}
            className="gap-0.5"
          >
            <FieldLabel
              htmlFor="goal-name"
              className="pl-2 text-sm text-muted-foreground"
            >
              Nombre
            </FieldLabel>
            <InputGroup className="h-10 overflow-hidden px-1">
              <InputGroupAddon align="inline-start">
                <TargetIcon className="text-muted-foreground" />
              </InputGroupAddon>
              <InputGroupInput
                id="goal-name"
                value={field.value}
                onChange={(event) => field.onChange(event.target.value)}
                onBlur={field.onBlur}
                placeholder=""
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
        name="mode"
        render={({ field }) => (
          <FinanceToggleField
            label="Modo"
            options={MODE_OPTIONS}
            value={field.value}
            onChange={field.onChange}
            disabled={state.isEdit}
          />
        )}
      />
      <FieldDescription className="text-xs">
        {modeDescription({
          isEdit: state.isEdit,
          isDedicated: state.isDedicated,
        })}
      </FieldDescription>
      <Controller
        control={control}
        name="accountId"
        render={({ field }) => (
          <Field className="gap-1">
            <FieldLabel className="text-sm text-muted-foreground">
              Cuenta de la meta
            </FieldLabel>
            <DestinationTrigger
              destination={
                field.value
                  ? encodeLedgerTarget("account", field.value)
                  : CATALOG_NONE
              }
              accounts={state.eligibleAccounts}
              cards={[]}
              display={display}
              placeholder="Elige la cuenta"
              onClick={() => state.openPicker("account")}
            />
            {errors.accountId?.message ? (
              <FieldError>{errors.accountId.message}</FieldError>
            ) : null}
          </Field>
        )}
      />
      <FieldDescription className="text-xs">
        {state.isDedicated
          ? "Solo cuentas de inversión o de ahorros sin otra meta."
          : "Elige la cuenta donde guardas este dinero."}
      </FieldDescription>
      <Button
        type="button"
        variant="outline"
        className="h-11 w-full"
        onClick={() => state.openPicker("accountCreate")}
      >
        <PlusIcon className="size-4 shrink-0" aria-hidden="true" />
        Nueva cuenta
      </Button>
    </SummarySection>
  )
}
