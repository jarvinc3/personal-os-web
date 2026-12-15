"use client"

import { CircleCheckIcon, HandCoinsIcon, PencilIcon } from "lucide-react"

import { FinanceMoneyField } from "@/src/modules/finance/shared/components/forms/money-field"
import { Money } from "@/src/modules/finance/shared/components/money"
import { DestinationTrigger } from "@/src/modules/finance/shared/components/pickers/destination-trigger"
import { CATALOG_NONE } from "@/src/modules/finance/shared/constants/catalog"
import { encodeLedgerTarget } from "@/src/modules/finance/shared/lib/ledger/ledger-payloads"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceAccount } from "@/src/modules/finance/shared/types/entities.types"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/src/shared/components/ui/alert"
import { Button } from "@/src/shared/components/ui/button"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/src/shared/components/ui/field"

type LoanPaymentSectionProps = {
  amount: {
    value: string
    error: string | null
    currency: string
    onChange: (amount: string) => void
  }
  excess: {
    amount: number
    needsChoice: boolean
    asPrepayment: boolean
    parsedAmount: number
    dueTotal: number
    onApplyToCapital: () => void
    onCorrect: () => void
  }
  account: {
    accounts: FinanceAccount[]
    effectiveAccountId: string
    display: FinanceMoneyDisplay
    onOpen: () => void
  }
}

export function LoanPaymentSection({
  amount,
  excess,
  account,
}: LoanPaymentSectionProps) {
  return (
    <SummarySection title="Pago" icon={HandCoinsIcon}>
      <FinanceMoneyField
        calculatorKey="loan-payment-amount"
        label="Monto"
        amount={amount.value}
        onAmountChange={amount.onChange}
        onAmountCommit={amount.onChange}
        amountError={amount.error ?? undefined}
        currency={amount.currency}
      />
      {excess.needsChoice ? (
        <Alert>
          <CircleCheckIcon />
          <AlertTitle>
            Pagas <Money value={excess.amount} display={account.display} /> de
            más
          </AlertTitle>
          <AlertDescription>
            Elige si ese excedente abona al capital o si corriges el monto de la
            cuota.
          </AlertDescription>
          <div className="col-start-2 mt-2 flex flex-wrap gap-2">
            <Button type="button" size="sm" onClick={excess.onApplyToCapital}>
              <HandCoinsIcon className="size-4 shrink-0" />
              Abonar el excedente a capital
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={excess.onCorrect}
            >
              <PencilIcon className="size-4 shrink-0" />
              Corregir el monto
            </Button>
          </div>
        </Alert>
      ) : null}
      {excess.asPrepayment && excess.amount > 0 ? (
        <FieldDescription className="text-xs">
          El excedente de{" "}
          <Money value={excess.amount} display={account.display} /> abona al
          capital.
        </FieldDescription>
      ) : null}
      {excess.parsedAmount > 0 && excess.parsedAmount < excess.dueTotal ? (
        <FieldDescription className="text-xs">
          Pago parcial: quedarán{" "}
          <Money
            value={excess.dueTotal - excess.parsedAmount}
            display={account.display}
          />{" "}
          de esta cuota.
        </FieldDescription>
      ) : null}
      <Field className="gap-1">
        <FieldLabel className="text-sm text-muted-foreground">
          Cuenta de pago
        </FieldLabel>
        <DestinationTrigger
          destination={
            account.effectiveAccountId
              ? encodeLedgerTarget("account", account.effectiveAccountId)
              : CATALOG_NONE
          }
          accounts={account.accounts}
          cards={[]}
          display={account.display}
          placeholder="Elige la cuenta"
          onClick={account.onOpen}
        />
        {account.accounts.length === 0 ? (
          <FieldError>Necesitas una cuenta activa.</FieldError>
        ) : null}
      </Field>
    </SummarySection>
  )
}
