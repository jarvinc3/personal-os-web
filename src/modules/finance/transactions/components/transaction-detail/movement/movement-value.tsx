"use client"

import { CopyIcon, Undo2Icon } from "lucide-react"

import { Money } from "@/src/modules/finance/shared/components/money"
import { MovementNoticeMark } from "@/src/modules/finance/transactions/components/transaction-detail/movement/movement-notice-mark"
import { TransactionStatusMark } from "@/src/modules/finance/transactions/components/transaction-form/transaction-status-mark"
import { FINANCE_REVERSAL_PARTIAL_LABEL } from "@/src/modules/finance/transactions/lib/transaction/group-reversals"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import { cn } from "@/src/shared/lib/utils"

type MovementValueProps = {
  transaction: FinanceTransaction
  display: FinanceMoneyDisplay
  amount: string
  currency: string
  sign: "+" | "−" | null
  isTransfer: boolean
  rateLabel: string | null
  timeLabel: string | null
  partial: boolean
  paired: boolean
  isInactive: boolean
  isReversed: boolean
}

export function MovementValue({
  transaction,
  display,
  amount,
  currency,
  sign,
  isTransfer,
  rateLabel,
  timeLabel,
  partial,
  paired,
  isInactive,
  isReversed,
}: MovementValueProps) {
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
            className={isTransfer ? "text-info" : undefined}
          />
        </span>
        {rateLabel ? (
          <span className="text-[11px] text-muted-foreground tabular-nums">
            {rateLabel}
          </span>
        ) : null}
        {timeLabel ? (
          <span
            className={cn(
              "text-xs whitespace-nowrap text-muted-foreground tabular-nums",
              isInactive && "opacity-50"
            )}
          >
            {timeLabel}
          </span>
        ) : null}
      </div>
      {transaction.possibleDuplicateOfId ? (
        <MovementNoticeMark icon={CopyIcon} label="¿Duplicado?" />
      ) : null}
      {partial ? (
        <MovementNoticeMark
          icon={Undo2Icon}
          label={FINANCE_REVERSAL_PARTIAL_LABEL}
        />
      ) : (
        <TransactionStatusMark
          status={isReversed || paired ? "REVERSED" : transaction.status}
        />
      )}
    </div>
  )
}
