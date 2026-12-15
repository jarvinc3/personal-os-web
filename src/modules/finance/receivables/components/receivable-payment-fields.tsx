"use client"

import type { ReactNode } from "react"
import { HandshakeIcon } from "lucide-react"
import { Controller } from "react-hook-form"

import { ReceivablePaymentAccount } from "@/src/modules/finance/receivables/components/receivable-payment-account"
import { ReceivablePaymentAmount } from "@/src/modules/finance/receivables/components/receivable-payment-amount"
import { ReceivablePaymentExcessPanel } from "@/src/modules/finance/receivables/components/receivable-payment-excess-panel"
import type { useReceivablePaymentForm } from "@/src/modules/finance/receivables/hooks/use-receivable-payment-form"
import { FinanceDateField } from "@/src/modules/finance/shared/components/forms/date-field"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceReceivable,
} from "@/src/modules/finance/shared/types/entities.types"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { FieldDescription } from "@/src/shared/components/ui/field"

type ReceivablePaymentFieldsProps = {
  form: ReturnType<typeof useReceivablePaymentForm>
  accounts: FinanceAccount[]
  receivable: SessionReceivable
  display: FinanceMoneyDisplay
  onOpenAccount: () => void
}

type SessionReceivable = {
  outstanding: number | undefined
  outstandingLabel: ReactNode
  currency: FinanceReceivable["currency"] | undefined
}

export function ReceivablePaymentFields({
  form,
  accounts,
  receivable,
  display,
  onOpenAccount,
}: ReceivablePaymentFieldsProps) {
  const excess = form.excess
  const moneyDisplay = {
    ...display,
    currency: receivable.currency ?? display.currency,
  }
  return (
    <SummarySection title="Cobro" icon={HandshakeIcon}>
      <ReceivablePaymentAmount
        control={form.control}
        trigger={form.trigger}
        setAmount={form.setAmount}
        amountError={form.errors.amount?.message}
        currency={receivable.currency}
        outstanding={receivable.outstanding}
        display={moneyDisplay}
      />
      {excess.isExceeding ? (
        <ReceivablePaymentExcessPanel excess={excess} display={moneyDisplay} />
      ) : null}
      <ReceivablePaymentAccount
        control={form.control}
        errors={form.errors}
        accounts={accounts}
        display={display}
        onOpen={onOpenAccount}
      />
      <Controller
        control={form.control}
        name="paidAt"
        render={({ field }) => (
          <FinanceDateField
            label="Fecha"
            value={field.value}
            onChange={field.onChange}
            optional
          />
        )}
      />
      <FieldDescription className="text-xs">
        {receivable.outstandingLabel ? (
          <>
            Queda por cobrar {receivable.outstandingLabel}. El cobro crea un
            ingreso en la cuenta elegida.
          </>
        ) : (
          "El cobro crea un ingreso en la cuenta elegida."
        )}
      </FieldDescription>
    </SummarySection>
  )
}
