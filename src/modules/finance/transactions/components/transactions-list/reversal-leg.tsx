"use client"

import Link from "next/link"

import { Money } from "@/src/modules/finance/shared/components/money"
import { formatFinanceDateTimeLabel } from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import {
  displayedMovementSign,
  isInactiveTransactionStatus,
  isTransferTransaction,
  movementSideMoney,
} from "@/src/modules/finance/shared/lib/ledger/transactions/transactions-query"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import { LinkPendingOverlay } from "@/src/shared/components/shell/navigation-pending"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemTitle,
  ItemValue,
} from "@/src/shared/components/ui/item"
import { cn } from "@/src/shared/lib/utils"

type ReversalLegProps = {
  leg: FinanceTransaction
  roleLabel: string
  display: FinanceMoneyDisplay
  isLast: boolean
}

function reversalSourceLabel(source: string | null): string {
  if (source === "EMAIL") {
    return "Correo"
  }
  if (source === "AI") {
    return "Asistente"
  }
  return "Manual"
}

export function ReversalLeg({
  leg,
  roleLabel,
  display,
  isLast,
}: ReversalLegProps) {
  const detail =
    leg.merchant ??
    leg.description ??
    leg.accountName ??
    leg.cardName ??
    "Movimiento"
  const isInactive = isInactiveTransactionStatus(leg.status)
  const side = movementSideMoney(leg)
  const sign = displayedMovementSign(leg)

  return (
    <Item
      variant="default"
      render={<Link href={APP_ROUTES.app.financeTransaction(leg.id)} />}
    >
      <ItemContent>
        <ItemTitle>{roleLabel}</ItemTitle>
      </ItemContent>
      <ItemActions>
        <ItemValue className="max-w-[45vw] truncate text-xs md:max-w-[22rem] md:text-right">
          {`${detail} · ${formatFinanceDateTimeLabel(leg.transactionDate, display.locale)} · ${reversalSourceLabel(leg.source)}`}
        </ItemValue>
        <span className="text-sm font-semibold tabular-nums">
          <span
            className={cn(isInactive && "text-muted-foreground line-through")}
          >
            <Money
              value={side.amount}
              display={{ ...display, currency: side.currency }}
              sign={sign ?? undefined}
              tone="auto"
              className={isTransferTransaction(leg) ? "text-info" : undefined}
            />
          </span>
        </span>
        <LinkPendingOverlay />
      </ItemActions>
    </Item>
  )
}
