"use client"

import { CoinsIcon, CreditCardIcon, WalletIcon } from "lucide-react"

import { FinanceDateField } from "@/src/modules/finance/shared/components/forms/date-field"
import { FinanceMoneyField } from "@/src/modules/finance/shared/components/forms/money-field"
import { Money } from "@/src/modules/finance/shared/components/money"
import { DestinationTrigger } from "@/src/modules/finance/shared/components/pickers/destination-trigger"
import { CATALOG_NONE } from "@/src/modules/finance/shared/constants/catalog"
import { encodeLedgerTarget } from "@/src/modules/finance/shared/lib/ledger/ledger-payloads"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceAccount } from "@/src/modules/finance/shared/types/entities.types"
import { Button } from "@/src/shared/components/ui/button"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/src/shared/components/ui/field"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/src/shared/components/ui/toggle-group"

type CardPaymentSectionProps = {
  amount: {
    value: string
    error: string | null
    currency: string
    currencies: readonly string[]
    minimum: number | null
    closing: number | null
    onValueChange: (amount: string) => void
    onCurrencyChange: (currency: string) => void
  }
  account: {
    accounts: FinanceAccount[]
    effectiveAccountId: string
    display: FinanceMoneyDisplay
    onOpen: () => void
  }
  date: {
    value: string
    onChange: (date: string) => void
  }
}

export function CardPaymentSection({
  amount,
  account,
  date,
}: CardPaymentSectionProps) {
  return (
    <SummarySection title="Pago" icon={CreditCardIcon}>
      {amount.currencies.length > 1 ? (
        <Field className="gap-1">
          <FieldLabel>Moneda</FieldLabel>
          <ToggleGroup
            value={[amount.currency]}
            onValueChange={(next) => {
              if (next.length > 0) {
                amount.onCurrencyChange(next[0])
              }
            }}
            variant="outline"
            size="sm"
            aria-label="Moneda"
          >
            {amount.currencies.map((code) => (
              <ToggleGroupItem key={code} value={code} className="rounded-full">
                {code}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </Field>
      ) : null}

      <FinanceMoneyField
        calculatorKey="card-payment-amount"
        label="Monto"
        amount={amount.value}
        onAmountChange={amount.onValueChange}
        onAmountCommit={(next) => amount.onValueChange(next)}
        amountError={amount.error ?? undefined}
        currency={amount.currency}
      />

      <div className="flex flex-wrap gap-2">
        {amount.minimum !== null && amount.minimum > 0 ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => amount.onValueChange(String(amount.minimum))}
          >
            <CoinsIcon className="size-4 shrink-0" />
            Pago mínimo{" "}
            <Money value={amount.minimum} display={account.display} />
          </Button>
        ) : null}
        {amount.closing !== null && amount.closing > 0 ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => amount.onValueChange(String(amount.closing))}
          >
            <WalletIcon className="size-4 shrink-0" />
            Balance al corte{" "}
            <Money value={amount.closing} display={account.display} />
          </Button>
        ) : null}
      </div>

      <Field className="gap-1">
        <FieldLabel className="text-sm text-muted-foreground">
          Cuenta de origen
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

      <FinanceDateField
        label="Fecha"
        value={date.value}
        onChange={date.onChange}
      />

      <FieldDescription className="text-xs">
        El pago no cuenta como gasto: solo mueve dinero a la tarjeta.
      </FieldDescription>
    </SummarySection>
  )
}
