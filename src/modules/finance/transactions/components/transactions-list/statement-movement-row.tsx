"use client"

import { formatCalendarDate } from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import {
  isTransferTransaction,
  movementSign,
} from "@/src/modules/finance/shared/lib/ledger/transactions/transactions-query"
import { Money } from "@/src/modules/finance/shared/components/money"
import { MovementRow } from "@/src/modules/finance/transactions/components/transaction-detail/movement/movement-row"
import { MovementTypeMark } from "@/src/modules/finance/transactions/components/transaction-detail/movement/movement-type-mark"
import type { StatementMovementRowModel } from "@/src/modules/finance/transactions/lib/transaction/statement-movement"

type StatementMovementRowProps = {
  movement: StatementMovementRowModel
  display: FinanceMoneyDisplay
  isLast?: boolean
}

/** Bank line or leftover movement in the canonical row; it never navigates (#284). */
export function StatementMovementRow({
  movement,
  display,
  isLast = true,
}: StatementMovementRowProps) {
  const sign =
    movement.amount === null
      ? null
      : movementSign({
          type: movement.type,
          ledgerAmount: movement.amount,
        })

  const isTransfer = isTransferTransaction({
    type: movement.type,
    transferGroupId: null,
  })

  return (
    <MovementRow
      title={movement.title}
      description={formatCalendarDate(movement.date, display.locale)}
      leading={
        <MovementTypeMark
          type={movement.type}
          isTransfer={isTransfer}
          sign={sign}
          variant="surface"
        />
      }
      value={
        <Money
          value={movement.amount}
          display={{ ...display, currency: movement.currency }}
          sign={sign ?? undefined}
          tone="auto"
          className={isTransfer ? "text-info" : undefined}
        />
      }
      isLast={isLast}
    />
  )
}
