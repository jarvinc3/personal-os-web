"use client"

import { CoinsIcon, DivideIcon } from "lucide-react"
import { Controller, type Control, type UseFormTrigger } from "react-hook-form"

import type { ReceivablePaymentFormValues } from "@/src/modules/finance/receivables/lib/receivable-payment-form"
import { FinanceMoneyField } from "@/src/modules/finance/shared/components/forms/money-field"
import { Money } from "@/src/modules/finance/shared/components/money"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { Button } from "@/src/shared/components/ui/button"

type ReceivablePaymentAmountProps = {
  control: Control<ReceivablePaymentFormValues>
  trigger: UseFormTrigger<ReceivablePaymentFormValues>
  setAmount: (amount: string) => void
  amountError: string | undefined
  currency: string | undefined
  outstanding: number | undefined
  display: FinanceMoneyDisplay
}

export function ReceivablePaymentAmount({
  control,
  trigger,
  setAmount,
  amountError,
  currency,
  outstanding,
  display,
}: ReceivablePaymentAmountProps) {
  return (
    <>
      <Controller
        control={control}
        name="amount"
        render={({ field }) => (
          <FinanceMoneyField
            calculatorKey="receivable-payment-amount"
            label="Monto"
            amount={field.value}
            onAmountChange={field.onChange}
            onAmountCommit={(next) => {
              field.onChange(next)
              void trigger("amount")
            }}
            onAmountBlur={field.onBlur}
            amountError={amountError}
            currency={currency}
          />
        )}
      />
      {outstanding !== undefined && outstanding > 0 ? (
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setAmount(String(outstanding))}
          >
            <CoinsIcon className="size-4 shrink-0" />
            Todo <Money value={outstanding} display={display} />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setAmount(String(outstanding / 2))}
          >
            <DivideIcon className="size-4 shrink-0" />
            Mitad
          </Button>
        </div>
      ) : null}
    </>
  )
}
