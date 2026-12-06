"use client"

import { Badge } from "@/src/shared/components/ui/badge"
import { Money } from "@/src/modules/finance/shared/components/money"
import { TransactionStatusMark } from "@/src/modules/finance/transactions/components/transaction-form/transaction-status-mark"
import { FINANCE_REVERSAL_PARTIAL_LABEL } from "@/src/modules/finance/transactions/lib/transaction/group-reversals"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import { FINANCE_TRANSACTION_STATUS_LABEL } from "@/src/modules/finance/shared/types/entities.types"
import { cn } from "@/src/shared/lib/utils"

type MovementValueProps = {
  transaction: FinanceTransaction
  display: FinanceMoneyDisplay
  amount: string
  currency: string
  sign: "+" | "−" | null
  rateLabel: string | null
  partial: boolean
  paired: boolean
  isInactive: boolean
  isReversed: boolean
}

/** Monto del movimiento con su tasa, sus avisos de estado y su marca. */
export function MovementValue({
  transaction,
  display,
  amount,
  currency,
  sign,
  rateLabel,
  partial,
  paired,
  isInactive,
  isReversed,
}: MovementValueProps) {
  const hasStatusBadge =
    Boolean(transaction.possibleDuplicateOfId) ||
    partial ||
    paired ||
    isReversed

  return (
    <div className="flex items-center justify-end gap-1">
      <div className="flex flex-col items-end">
        <span
          className={cn(
            isInactive && "text-muted-foreground line-through opacity-50"
          )}
        >
          <Money
            value={amount}
            display={{ ...display, currency }}
            sign={sign ?? undefined}
            tone="auto"
          />
        </span>
        {rateLabel ? (
          <span className="text-[11px] text-muted-foreground tabular-nums">
            {rateLabel}
          </span>
        ) : null}
        {hasStatusBadge ? (
          <span className="flex flex-col items-end gap-1 font-normal">
            {transaction.possibleDuplicateOfId ? (
              <Badge variant="warning">¿Duplicado?</Badge>
            ) : null}
            {partial ? (
              <Badge variant="warning">{FINANCE_REVERSAL_PARTIAL_LABEL}</Badge>
            ) : paired || isReversed ? (
              <Badge variant="info">
                {FINANCE_TRANSACTION_STATUS_LABEL.REVERSED}
              </Badge>
            ) : null}
          </span>
        ) : null}
      </div>
      <TransactionStatusMark
        status={isReversed || paired ? "REVERSED" : transaction.status}
      />
    </div>
  )
}
