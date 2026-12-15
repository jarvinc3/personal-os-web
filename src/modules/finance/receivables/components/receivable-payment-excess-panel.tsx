"use client"

import {
  HandCoinsIcon,
  TrendingUpIcon,
  WalletIcon,
  type LucideIcon,
} from "lucide-react"

import type {
  ReceivableExcessHandling,
  ReceivablePaymentExcess,
} from "@/src/modules/finance/receivables/hooks/use-receivable-payment-excess"
import { Money } from "@/src/modules/finance/shared/components/money"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { Button } from "@/src/shared/components/ui/button"

type ExcessOption = {
  value: ReceivableExcessHandling
  label: string
  icon: LucideIcon
}

const EXCESS_OPTIONS: readonly ExcessOption[] = [
  { value: "EXTRA_INCOME", label: "Ingreso extra", icon: TrendingUpIcon },
  { value: "CREDIT_BALANCE", label: "Saldo a favor", icon: WalletIcon },
  { value: "APPLY_TO_RECEIVABLE", label: "A otro cobro", icon: HandCoinsIcon },
]

type ReceivablePaymentExcessPanelProps = {
  excess: ReceivablePaymentExcess
  display: FinanceMoneyDisplay
}

export function ReceivablePaymentExcessPanel({
  excess,
  display,
}: ReceivablePaymentExcessPanelProps) {
  const options = EXCESS_OPTIONS.filter(
    (option) =>
      option.value !== "APPLY_TO_RECEIVABLE" || excess.targetOptions.length > 0
  )
  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-border p-3">
      <p className="text-sm font-semibold">
        Sobra <Money value={excess.amount} display={display} />
      </p>
      <p className="text-sm text-muted-foreground">
        Elige qué hacer con la diferencia.
      </p>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <Button
            key={option.value}
            type="button"
            variant={excess.handling === option.value ? "default" : "outline"}
            size="sm"
            onClick={() => excess.choose(option.value)}
          >
            <option.icon className="size-4 shrink-0" />
            {option.label}
          </Button>
        ))}
      </div>
      {excess.applyToAnother ? (
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium">Cobro que recibe</p>
          {excess.targetOptions.map((option) => (
            <Button
              key={option.id}
              type="button"
              variant={
                excess.targetReceivableId === option.id ? "default" : "outline"
              }
              size="sm"
              className="justify-between"
              onClick={() => excess.chooseTarget(option.id)}
            >
              <span className="truncate">{option.debtorName}</span>
              <span className="tabular-nums">
                <Money value={option.pending} display={display} />
              </span>
            </Button>
          ))}
          {excess.needsTarget ? (
            <p className="text-xs text-muted-foreground">
              Elige el cobro que recibe la diferencia.
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
