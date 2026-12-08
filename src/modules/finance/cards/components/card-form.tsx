"use client"

import { SaveIcon } from "lucide-react"

import { CardBalanceRefresh } from "@/src/modules/finance/cards/components/card-balance-refresh"
import { CardBalancesSection } from "@/src/modules/finance/cards/components/card-balances-section"
import { CardFormSheets } from "@/src/modules/finance/cards/components/card-form-sheets"
import {
  CardCycleSection,
  CardOptionalDetailsSection,
} from "@/src/modules/finance/cards/components/card-form-sections"
import { CardIdentitySection } from "@/src/modules/finance/cards/components/card-identity-section"
import { CardTypeToggle } from "@/src/modules/finance/cards/components/card-type-toggle"
import { CardVisual } from "@/src/modules/finance/cards/components/card-visual"
import { useCardFormModel } from "@/src/modules/finance/cards/hooks/use-card-form-model"
import { useCardFormPickers } from "@/src/modules/finance/cards/hooks/use-card-form-pickers"
import { useCardFormSubmit } from "@/src/modules/finance/cards/hooks/use-card-form-submit"
import type { CardFormPrefill } from "@/src/modules/finance/cards/lib/card-form-values"
import { canManageCardBalances } from "@/src/modules/finance/shared/lib/instruments/cards/card-balances"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceCard,
  FinanceInstitution,
} from "@/src/modules/finance/shared/types/entities.types"
import { FormShell } from "@/src/shared/components/forms/form-shell"

type CardFormProps = {
  card?: FinanceCard | null
  institutions: FinanceInstitution[]
  accounts: FinanceAccount[]
  defaultCurrency: string
  defaultInstitutionId?: string
  /** Valores del correo para el alta desde una propuesta. */
  prefill?: CardFormPrefill
  display: FinanceMoneyDisplay
  onDone: () => void
  /** Alta desde una propuesta: entrega la tarjeta creada. */
  onCreated?: (card: FinanceCard) => void
  /** Institución elegida fuera del formulario; se sincroniza sin reiniciarlo. */
  selectedInstitutionId?: string
  onUpdateBalance?: (card: FinanceCard) => void
}

export function CardForm({
  card = null,
  institutions,
  accounts,
  defaultCurrency,
  defaultInstitutionId,
  prefill = {},
  display,
  onDone,
  onCreated,
  onUpdateBalance,
  selectedInstitutionId: chosenInstitutionId,
}: CardFormProps) {
  const isEdit = Boolean(card)
  const { isPending, submit } = useCardFormSubmit({ card, onCreated, onDone })
  const model = useCardFormModel({
    card,
    institutions,
    accounts,
    defaultCurrency,
    defaultInstitutionId,
    prefill,
    selectedInstitutionId: chosenInstitutionId,
    isPending,
  })
  const pickers = useCardFormPickers({
    balances: model.balances,
    defaultCurrency,
    setValue: model.setValue,
  })
  const onSubmit = model.handleSubmit(submit)

  return (
    <>
      <FormShell
        onSubmit={() => void onSubmit()}
        submitLabel={isEdit ? "Guardar" : "Crear tarjeta"}
        submitIcon={SaveIcon}
        isSubmitting={isPending}
        submitDisabled={!model.canSave}
      >
        <CardVisual
          card={model.preview.card}
          balances={model.preview.balances}
          display={display}
        />

        <CardTypeToggle control={model.control} />

        <CardIdentitySection
          control={model.control}
          errors={model.errors}
          cardType={model.cardType}
          selectedInstitution={model.selectedInstitution}
          hasInstitutions={model.hasInstitutions}
          institutionAccounts={model.institutionAccounts}
          selectedAccountId={model.accountId}
          display={display}
          onOpenInstitution={pickers.openInstitution}
          onOpenAccount={pickers.openAccount}
        />

        {!isEdit && model.cardType === "CREDIT" ? (
          <CardBalancesSection
            form={{
              control: model.control,
              errors: model.errors,
              onTrigger: model.trigger,
            }}
            balances={{
              rows: model.balanceRows,
              values: model.balances,
              defaultCurrency,
            }}
            canAddCurrency={model.canAddCurrency}
            actions={{
              onRemoveRow: model.onRemoveBalance,
              onAddCurrency: model.onAddBalance,
              onOpenCurrency: pickers.openCurrency,
            }}
          />
        ) : null}

        {card && canManageCardBalances(card) && onUpdateBalance ? (
          <CardBalanceRefresh card={card} onUpdateBalance={onUpdateBalance} />
        ) : null}

        {model.cardType === "CREDIT" ? (
          <CardCycleSection control={model.control} errors={model.errors} />
        ) : null}

        <CardOptionalDetailsSection
          control={model.control}
          openByDefault={isEdit}
        />

        {model.hasInstitutions ? null : (
          <p className="text-sm text-muted-foreground">
            Crea una institución en Productos antes de agregar una tarjeta.
          </p>
        )}
      </FormShell>

      <CardFormSheets
        picker={pickers.picker}
        closeHandlerFor={pickers.closeHandlerFor}
        institutions={institutions}
        institutionAccounts={model.institutionAccounts}
        display={display}
        selectedInstitutionId={model.institutionId}
        defaultCurrency={defaultCurrency}
        currencyRowValue={pickers.currencyRowValue}
        onSelectInstitution={pickers.selectInstitution}
        onSelectAccount={pickers.selectAccount}
        onSelectCurrency={pickers.selectCurrency}
      />
    </>
  )
}
