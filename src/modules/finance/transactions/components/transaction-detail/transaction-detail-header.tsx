"use client"

import { BrandLogo } from "@/src/modules/finance/shared/components/brand-logo"
import { Money } from "@/src/modules/finance/shared/components/money"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import {
  displayedMovementSign,
  isAccountTransferTransaction,
  isInactiveTransactionStatus,
  isTransferTransaction,
  movementSideMoney,
  transferDirectionLabel,
} from "@/src/modules/finance/shared/lib/ledger/transactions/transactions-query"
import {
  FINANCE_TRANSACTION_STATUS_LABEL,
  type FinanceCategory,
  type FinanceTransaction,
} from "@/src/modules/finance/shared/types/entities.types"
import { MovementTypeMark } from "@/src/modules/finance/transactions/components/transaction-detail/movement/movement-type-mark"
import { transactionStatusMark } from "@/src/modules/finance/transactions/components/transaction-form/transaction-status-mark"
import {
  transactionDetailCardTone,
  transactionTypeLabel,
} from "@/src/modules/finance/transactions/lib/transaction/transaction-detail"
import { Badge } from "@/src/shared/components/ui/badge"
import { cn } from "@/src/shared/lib/utils"

type TransactionDetailHeaderProps = {
  transaction: FinanceTransaction
  display: FinanceMoneyDisplay
  categories: readonly FinanceCategory[]
}

function movementIcon({
  transaction,
  categories,
  isTransfer,
}: {
  transaction: FinanceTransaction
  categories: readonly FinanceCategory[]
  isTransfer: boolean
}): string | undefined {
  if (isTransfer || !transaction.categoryId) {
    return undefined
  }
  const category = categories.find((item) => item.id === transaction.categoryId)
  if (!category) {
    return undefined
  }
  const parent = category.parentId
    ? categories.find((item) => item.id === category.parentId)
    : undefined
  return category.icon?.trim() || parent?.icon?.trim() || undefined
}

function movementTitle(
  transaction: FinanceTransaction,
  isTransfer: boolean
): string {
  if (isTransfer) {
    return transferDirectionLabel(transaction)
  }
  return (
    transaction.merchantName ??
    transaction.merchant ??
    transaction.description ??
    transaction.accountName ??
    "Movimiento"
  )
}

function headerAmount(transaction: FinanceTransaction): {
  amount: string
  currency: string
  label: string
} {
  const isAccountTransfer = isAccountTransferTransaction(transaction)
  const receivedSide =
    isAccountTransfer && transaction.transferToAmount
      ? {
          amount: transaction.transferToAmount,
          currency: transaction.transferToCurrency ?? transaction.currency,
        }
      : null
  const side = receivedSide ?? movementSideMoney(transaction)
  return {
    amount: side.amount,
    currency: side.currency,
    label: isAccountTransfer ? "Monto recibido" : "Monto",
  }
}

function HeaderLeading({
  transaction,
  title,
  icon,
  isTransfer,
  sign,
  isInactive,
}: {
  transaction: FinanceTransaction
  title: string
  icon: string | undefined
  isTransfer: boolean
  sign: "+" | "−" | null
  isInactive: boolean
}) {
  return (
    <span
      className={cn(
        "flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white/15",
        isInactive && "opacity-50"
      )}
    >
      {transaction.merchantLogoUrl ? (
        <BrandLogo
          name={title}
          logoUrl={transaction.merchantLogoUrl}
          size={40}
        />
      ) : (
        <HeaderLeadingFallback
          transaction={transaction}
          icon={icon}
          isTransfer={isTransfer}
          sign={sign}
        />
      )}
    </span>
  )
}

function HeaderLeadingFallback({
  transaction,
  icon,
  isTransfer,
  sign,
}: {
  transaction: FinanceTransaction
  icon: string | undefined
  isTransfer: boolean
  sign: "+" | "−" | null
}) {
  if (icon) {
    return (
      <span className="text-lg" aria-hidden>
        {icon}
      </span>
    )
  }
  return (
    <MovementTypeMark
      type={transaction.type}
      isTransfer={isTransfer}
      sign={sign}
      size={24}
    />
  )
}

export function TransactionDetailHeader({
  transaction: tx,
  display,
  categories,
}: TransactionDetailHeaderProps) {
  const isTransfer = isTransferTransaction(tx)
  const isInactive = isInactiveTransactionStatus(tx.status)
  const icon = movementIcon({ transaction: tx, categories, isTransfer })
  const sign = displayedMovementSign(tx)
  const amount = headerAmount(tx)
  const title = movementTitle(tx, isTransfer)
  const typeLabel = transactionTypeLabel(tx.type)
  const toneToken = transactionDetailCardTone(tx, categories)
  const statusMark = transactionStatusMark(tx.status)
  const StatusIcon = statusMark.icon

  return (
    <div
      className="relative flex flex-col gap-3 overflow-hidden rounded-2xl p-4 text-white"
      style={{
        backgroundImage: `linear-gradient(160deg, color-mix(in srgb, ${toneToken} 68%, #000) 0%, color-mix(in srgb, ${toneToken} 48%, #000) 100%)`,
      }}
    >
      <div className="flex items-start gap-3">
        <HeaderLeading
          transaction={tx}
          title={title}
          icon={icon}
          isTransfer={isTransfer}
          sign={sign}
          isInactive={isInactive}
        />
        <div className="min-w-0 flex-1">
          <p
            className={cn(
              "min-w-0 text-sm leading-snug font-semibold wrap-anywhere whitespace-normal text-white",
              isInactive && "line-through opacity-70"
            )}
          >
            {title}
          </p>
          <p className="truncate text-xs text-white/80">{typeLabel}</p>
        </div>
        <Badge
          variant="ghost"
          data-status={tx.status}
          className="gap-1 border hover:bg-transparent"
          style={{
            borderColor: `color-mix(in srgb, ${statusMark.token} 75%, white)`,
            backgroundColor: `color-mix(in srgb, ${statusMark.token} 32%, rgb(0 0 0 / 0.55))`,
            color: `color-mix(in srgb, ${statusMark.token} 45%, white)`,
          }}
        >
          <StatusIcon className="size-3 shrink-0" aria-hidden />
          {FINANCE_TRANSACTION_STATUS_LABEL[tx.status]}
        </Badge>
      </div>

      <div className="flex items-center justify-between gap-3">
        <p className="shrink-0 text-[11px] font-medium tracking-[0.16em] text-white/75 uppercase">
          {amount.label}
        </p>
        <Money
          value={amount.amount}
          display={{ ...display, currency: amount.currency }}
          sign={sign ?? undefined}
          className={cn(
            "min-w-0 text-right text-xl font-bold text-white",
            isInactive && "line-through opacity-60"
          )}
        />
      </div>
    </div>
  )
}
