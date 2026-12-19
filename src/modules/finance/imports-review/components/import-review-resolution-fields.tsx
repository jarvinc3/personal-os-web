"use client"

import { ListChecksIcon } from "lucide-react"

import { FinanceDateField } from "@/src/modules/finance/shared/components/forms/date-field"
import { DestinationTrigger } from "@/src/modules/finance/shared/components/pickers/destination-trigger"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceCard,
} from "@/src/modules/finance/shared/types/entities.types"
import type {
  ImportReviewDestinationPlan,
  ImportReviewPlan,
} from "@/src/modules/finance/imports-review/lib/import-review-actions"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@/src/shared/components/ui/field"

type ImportReviewResolutionValues = {
  date: string
  destination: string
  card: string
  account: string
  onDateChange: (value: string) => void
}

type ImportReviewResolutionActions = {
  openDestination: () => void
  openCard: () => void
  openAccount: () => void
}

type ImportReviewResolutionCatalog = {
  accounts: FinanceAccount[]
  cards: FinanceCard[]
}

type ImportReviewResolutionFieldsProps = {
  plan: ImportReviewPlan
  values: ImportReviewResolutionValues
  actions: ImportReviewResolutionActions
  catalog: ImportReviewResolutionCatalog
  display: FinanceMoneyDisplay
  disabled: boolean
}

type DestinationFieldProps = {
  label: string
  placeholder: string
  value: string
  accounts: FinanceAccount[]
  cards: FinanceCard[]
  display: FinanceMoneyDisplay
  disabled: boolean
  onOpen: () => void
}

function ImportDestinationField({
  label,
  placeholder,
  value,
  accounts,
  cards,
  display,
  disabled,
  onOpen,
}: DestinationFieldProps) {
  return (
    <Field className="gap-1">
      <FieldLabel className="text-sm text-muted-foreground">{label}</FieldLabel>
      <DestinationTrigger
        destination={value}
        accounts={accounts}
        cards={cards}
        display={display}
        disabled={disabled}
        placeholder={placeholder}
        onClick={onOpen}
      />
    </Field>
  )
}

function DestinationFieldsForPlan({
  destination,
  values,
  actions,
  catalog,
  display,
  disabled,
}: {
  destination: ImportReviewDestinationPlan
  values: ImportReviewResolutionValues
  actions: ImportReviewResolutionActions
  catalog: ImportReviewResolutionCatalog
  display: FinanceMoneyDisplay
  disabled: boolean
}) {
  if (destination.kind === "none") {
    return null
  }
  if (destination.kind === "ledger") {
    return (
      <ImportDestinationField
        label="Cuenta o tarjeta"
        placeholder="Elige cuenta o tarjeta"
        value={values.destination}
        accounts={catalog.accounts}
        cards={catalog.cards}
        display={display}
        disabled={disabled}
        onOpen={actions.openDestination}
      />
    )
  }
  if (destination.kind === "card") {
    return (
      <ImportDestinationField
        label="Tarjeta de crédito"
        placeholder="Elige la tarjeta"
        value={values.card}
        accounts={[]}
        cards={catalog.cards}
        display={display}
        disabled={disabled}
        onOpen={actions.openCard}
      />
    )
  }
  if (destination.kind === "account") {
    return (
      <ImportDestinationField
        label="Cuenta"
        placeholder="Elige la cuenta"
        value={values.account}
        accounts={catalog.accounts}
        cards={[]}
        display={display}
        disabled={disabled}
        onOpen={actions.openAccount}
      />
    )
  }
  return (
    <>
      <ImportDestinationField
        label="Tarjeta de crédito"
        placeholder="La del correo si no eliges"
        value={values.card}
        accounts={[]}
        cards={catalog.cards}
        display={display}
        disabled={disabled}
        onOpen={actions.openCard}
      />
      <ImportDestinationField
        label="Cuenta de origen"
        placeholder="La del correo si no eliges"
        value={values.account}
        accounts={catalog.accounts}
        cards={[]}
        display={display}
        disabled={disabled}
        onOpen={actions.openAccount}
      />
      <FieldDescription className="px-1 text-xs">
        Opcional: si no eliges, se usan los últimos 4 dígitos del correo.
      </FieldDescription>
    </>
  )
}

export function ImportReviewResolutionFields({
  plan,
  values,
  actions,
  catalog,
  display,
  disabled,
}: ImportReviewResolutionFieldsProps) {
  if (!plan.showDate && plan.destination.kind === "none") {
    return null
  }

  return (
    <SummarySection title="Completar datos" icon={ListChecksIcon}>
      {plan.showDate ? (
        <FinanceDateField
          label="Fecha de la operación"
          value={values.date}
          onChange={values.onDateChange}
          disabled={disabled}
        />
      ) : null}
      <DestinationFieldsForPlan
        destination={plan.destination}
        values={values}
        actions={actions}
        catalog={catalog}
        display={display}
        disabled={disabled}
      />
    </SummarySection>
  )
}
