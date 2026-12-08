"use client"

import { BrandLogo } from "@/src/modules/finance/shared/components/brand-logo"
import { CategoryCard } from "@/src/modules/finance/shared/components/category-card"
import { Money } from "@/src/modules/finance/shared/components/money"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import {
  displayedMovementSign,
  formatTransactionDate,
  isInactiveTransactionStatus,
  isTransferTransaction,
  movementSideMoney,
  transferDirectionLabel,
} from "@/src/modules/finance/shared/lib/ledger/transactions/transactions-query"
import {
  FINANCE_TRANSACTION_STATUS_LABEL,
  type FinanceCategory,
  type FinanceTransaction,
  type FinanceTransactionStatus,
} from "@/src/modules/finance/shared/types/entities.types"
import { MovementTypeMark } from "@/src/modules/finance/transactions/components/transaction-detail/movement/movement-type-mark"
import { transactionTypeLabel } from "@/src/modules/finance/transactions/lib/transaction/transaction-detail"
import { Badge, badgeVariants } from "@/src/shared/components/ui/badge"
import { cn } from "@/src/shared/lib/utils"
import type { VariantProps } from "class-variance-authority"

type BadgeVariant = VariantProps<typeof badgeVariants>["variant"]

const STATUS_BADGE_VARIANT: Record<FinanceTransactionStatus, BadgeVariant> = {
  PENDING: "warning",
  CONFIRMED: "success",
  DECLINED: "destructive",
  CANCELLED: "secondary",
  REVERSED: "info",
}

type TransactionDetailHeaderProps = {
  transaction: FinanceTransaction
  display: FinanceMoneyDisplay
  categories: readonly FinanceCategory[]
}

export function TransactionDetailHeader({
  transaction: tx,
  display,
  categories,
}: TransactionDetailHeaderProps) {
  const isTransfer = isTransferTransaction(tx)
  const isInactive = isInactiveTransactionStatus(tx.status)
  const category = tx.categoryId
    ? (categories.find((item) => item.id === tx.categoryId) ?? null)
    : null
  const parent = category?.parentId
    ? (categories.find((item) => item.id === category.parentId) ?? null)
    : null
  const icon = isTransfer
    ? undefined
    : category?.icon?.trim() || parent?.icon?.trim()
  const sign = displayedMovementSign(tx)
  const side = movementSideMoney(tx)
  const title = isTransfer
    ? transferDirectionLabel(tx)
    : (tx.merchantName ??
      tx.merchant ??
      tx.description ??
      tx.accountName ??
      "Movimiento")
  const instrument =
    tx.cardName ?? tx.accountName ?? tx.transferToAccountName ?? null
  const dateLabel = formatTransactionDate(tx.transactionDate, display.locale)

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4">
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted",
            isInactive && "opacity-50"
          )}
        >
          {tx.merchantLogoUrl ? (
            <BrandLogo name={title} logoUrl={tx.merchantLogoUrl} size={40} />
          ) : icon ? (
            <span className="text-lg" aria-hidden>
              {icon}
            </span>
          ) : (
            <MovementTypeMark
              type={tx.type}
              isTransfer={isTransfer}
              sign={sign}
              size={24}
            />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <p
            className={cn(
              "truncate text-sm font-semibold",
              isInactive && "opacity-50"
            )}
          >
            {title}
          </p>
          {category && !isTransfer ? (
            <CategoryCard
              name={category.name}
              icon={category.icon}
              color={category.color}
              isSystem={category.isSystem}
              variant="chip"
            />
          ) : (
            <p className="truncate text-xs text-muted-foreground">
              {transactionTypeLabel(tx.type)}
            </p>
          )}
        </div>
        <Badge variant={STATUS_BADGE_VARIANT[tx.status]}>
          {FINANCE_TRANSACTION_STATUS_LABEL[tx.status]}
        </Badge>
      </div>

      <div className="flex flex-col gap-1">
        <p className="text-[11px] font-medium tracking-[0.16em] text-muted-foreground uppercase">
          Monto
        </p>
        <Money
          value={side.amount}
          display={{ ...display, currency: side.currency }}
          sign={sign ?? undefined}
          tone="auto"
          className={cn(
            "text-xl font-bold",
            isInactive && "text-muted-foreground line-through opacity-50"
          )}
        />
      </div>

      <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
        <span className="min-w-0 truncate">{dateLabel}</span>
        {instrument ? (
          <span className="shrink-0 truncate">{instrument}</span>
        ) : null}
      </div>
    </div>
  )
}
