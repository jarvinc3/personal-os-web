"use client"

import type { ReactNode } from "react"

import { Money } from "@/src/modules/finance/shared/components/money"
import { TransactionInstrument } from "@/src/modules/finance/transactions/components/transaction-form/transaction-instrument"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { formatFinanceTimeLabel } from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import {
  displayedMovementSign,
  isInactiveTransactionStatus,
  isTransferTransaction,
  movementSideMoney,
  OPERATION_LEG_ROLE,
  transferDirectionLabel,
  type FinanceInstrumentRef,
} from "@/src/modules/finance/shared/lib/ledger/transactions/transactions-query"
import type {
  FinanceCategory,
  FinanceTransaction,
} from "@/src/modules/finance/shared/types/entities.types"
import {
  crossCurrencyRate,
  transferRateLabel,
} from "@/src/modules/finance/transactions/lib/transfer/transfer-fx"

const TRANSFER_COLOR = "var(--info)"
const EXPENSE_COLOR = "var(--destructive)"
const INCOME_COLOR = "var(--success)"
const FALLBACK_COLOR = "var(--muted-foreground)"
const FALLBACK_TITLE = "Movimiento"

type TransactionMovementModel = {
  isTransfer: boolean
  isInactive: boolean
  isReversed: boolean
  icon: string | undefined
  color: string
  sign: "+" | "−" | null
  side: { amount: string; currency: string }
  rateLabel: string | null
  title: string
  description: ReactNode
}

type TransactionMovementModelInput = {
  transaction: FinanceTransaction
  categories: readonly FinanceCategory[]
  display: FinanceMoneyDisplay
  instrument?: FinanceInstrumentRef
}

function movementColor({
  transaction,
  categoryColor,
  isTransfer,
}: {
  transaction: Pick<FinanceTransaction, "type" | "categoryId">
  categoryColor: string | undefined
  isTransfer: boolean
}): string {
  if (isTransfer) {
    return TRANSFER_COLOR
  }
  if (categoryColor) {
    return categoryColor
  }
  if (transaction.categoryId) {
    return FALLBACK_COLOR
  }
  if (transaction.type === "DEBIT") {
    return EXPENSE_COLOR
  }
  if (transaction.type === "CREDIT") {
    return INCOME_COLOR
  }
  return FALLBACK_COLOR
}

export function transactionMovementModel({
  transaction,
  categories,
  display,
  instrument,
}: TransactionMovementModelInput): TransactionMovementModel {
  const categoryById = new Map(
    categories.map((category) => [category.id, category] as const)
  )
  const isTransfer = isTransferTransaction(transaction)
  const category = transaction.categoryId
    ? categoryById.get(transaction.categoryId)
    : undefined
  const parent = category?.parentId
    ? categoryById.get(category.parentId)
    : undefined
  const icon = isTransfer
    ? undefined
    : category?.icon?.trim() || parent?.icon?.trim()
  const categoryColor = category?.color?.trim() || parent?.color?.trim()
  const color = movementColor({ transaction, categoryColor, isTransfer })
  const crossRate =
    isTransfer && instrument ? crossCurrencyRate(transaction) : null
  const title = isTransfer
    ? transferDirectionLabel(transaction)
    : (transaction.merchantName ??
      transaction.merchant ??
      transaction.description ??
      transaction.accountName ??
      FALLBACK_TITLE)

  return {
    isTransfer,
    isInactive: isInactiveTransactionStatus(transaction.status),
    isReversed: transaction.status === "REVERSED",
    icon,
    color,
    sign: displayedMovementSign(transaction, instrument),
    side: movementSideMoney(transaction, instrument),
    rateLabel: crossRate
      ? transferRateLabel({ ...crossRate, locale: display.locale })
      : null,
    title,
    description: movementDescription({ transaction, display }),
  }
}

function movementDescription({
  transaction,
  display,
}: {
  transaction: FinanceTransaction
  display: FinanceMoneyDisplay
}): ReactNode {
  const feeLeg = transaction.legs?.find(
    (leg) => leg.legRole === OPERATION_LEG_ROLE.FEE
  )
  const instrumentLine =
    transaction.accountName || transaction.cardName ? (
      <TransactionInstrument
        transaction={transaction}
        suffix={formatFinanceTimeLabel(
          transaction.transactionDate,
          display.locale
        )}
      />
    ) : null
  if (!instrumentLine && !feeLeg) {
    return undefined
  }

  return (
    <span className="flex flex-col gap-0.5">
      {instrumentLine}
      {feeLeg ? (
        <span className="text-xs text-muted-foreground">
          Comisión{" "}
          <Money
            value={feeLeg.amount}
            display={{ ...display, currency: feeLeg.currency }}
          />
        </span>
      ) : null}
    </span>
  )
}
