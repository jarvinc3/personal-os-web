"use client"

import { CreditCardIcon, HashIcon } from "lucide-react"
import { Controller, type Control, type FieldErrors } from "react-hook-form"

import type { CardFormValues } from "@/src/modules/finance/cards/lib/card-form"
import { CardTextField } from "@/src/modules/finance/cards/components/card-text-field"
import { InstitutionTrigger } from "@/src/modules/finance/shared/components/pickers/institution-picker"
import { DestinationTrigger } from "@/src/modules/finance/shared/components/pickers/destination-trigger"
import { CATALOG_NONE } from "@/src/modules/finance/shared/constants/catalog"
import { encodeLedgerTarget } from "@/src/modules/finance/shared/lib/ledger/ledger-payloads"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceInstitution,
} from "@/src/modules/finance/shared/types/entities.types"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Field, FieldError, FieldLabel } from "@/src/shared/components/ui/field"

type CardIdentitySectionProps = {
  control: Control<CardFormValues>
  errors: FieldErrors<CardFormValues>
  cardType: CardFormValues["type"]
  selectedInstitution: FinanceInstitution | null
  hasInstitutions: boolean
  institutionAccounts: FinanceAccount[]
  selectedAccountId: string
  display: FinanceMoneyDisplay
  onOpenInstitution: () => void
  onOpenAccount: () => void
}

export function CardIdentitySection({
  control,
  errors,
  cardType,
  selectedInstitution,
  hasInstitutions,
  institutionAccounts,
  selectedAccountId,
  display,
  onOpenInstitution,
  onOpenAccount,
}: CardIdentitySectionProps) {
  const account =
    selectedAccountId && selectedAccountId !== CATALOG_NONE
      ? encodeLedgerTarget("account", selectedAccountId)
      : CATALOG_NONE

  return (
    <SummarySection title="Tarjeta" icon={CreditCardIcon}>
      <Field className="gap-1">
        <FieldLabel className="text-sm text-muted-foreground">
          Institución
        </FieldLabel>
        <InstitutionTrigger
          institution={selectedInstitution}
          placeholder={
            hasInstitutions
              ? "Elige la institución"
              : "Crea una institución primero"
          }
          disabled={!hasInstitutions}
          onClick={onOpenInstitution}
        />
        {errors.institutionId?.message ? (
          <FieldError>{errors.institutionId.message}</FieldError>
        ) : null}
      </Field>
      <Controller
        control={control}
        name="name"
        render={({ field }) => (
          <CardTextField
            id="card-name"
            label="Nombre"
            placeholder="Visa principal"
            icon={CreditCardIcon}
            value={field.value}
            error={errors.name?.message}
            onChange={field.onChange}
            onBlur={field.onBlur}
          />
        )}
      />
      <Controller
        control={control}
        name="lastFour"
        render={({ field }) => (
          <CardTextField
            id="card-last-four"
            label="Últimos 4 dígitos"
            placeholder="1234"
            icon={HashIcon}
            value={field.value}
            error={errors.lastFour?.message}
            onChange={field.onChange}
            onBlur={field.onBlur}
          />
        )}
      />
      {cardType === "DEBIT" ? (
        <Field className="gap-1">
          <FieldLabel className="text-sm text-muted-foreground">
            Cuenta asociada
          </FieldLabel>
          <DestinationTrigger
            destination={account}
            accounts={institutionAccounts}
            cards={[]}
            display={display}
            onClick={onOpenAccount}
          />
          {errors.accountId?.message ? (
            <FieldError>{errors.accountId.message}</FieldError>
          ) : null}
        </Field>
      ) : null}
    </SummarySection>
  )
}
