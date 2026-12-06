"use client"

import Link from "next/link"

import { Money } from "@/src/modules/finance/shared/components/money"
import type { TimelineDay } from "@/src/modules/finance/shared/lib/ledger/group-transactions-timeline"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceCategory } from "@/src/modules/finance/shared/types/entities.types"
import { TransactionMovementRow } from "@/src/modules/finance/transactions/components/transaction-detail/transaction-movement-row"
import { ReversalLeg } from "@/src/modules/finance/transactions/components/transactions-list/reversal-leg"
import {
  clusterDayRows,
  type ReversalGroup,
} from "@/src/modules/finance/transactions/lib/transaction/group-reversals"
import { LinkPendingOverlay } from "@/src/shared/components/shell/navigation-pending"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { cn } from "@/src/shared/lib/utils"
import { Undo2Icon } from "lucide-react"

type MonthDayProps = {
  day: TimelineDay
  categories: readonly FinanceCategory[]
  display: FinanceMoneyDisplay
  isExpanded: (transactionId: string) => boolean
  onToggleExpanded: (transactionId: string) => void
}

function OrphanOriginalLink({ transactionId }: { transactionId: string }) {
  return (
    <Link
      href={APP_ROUTES.app.financeTransaction(transactionId)}
      className="relative inline-flex items-center gap-1 text-xs font-medium text-info hover:underline"
    >
      <Undo2Icon className="size-3.5" aria-hidden />
      Ver original
      <LinkPendingOverlay spinnerClassName="size-3" />
    </Link>
  )
}

function DayCluster({
  cluster,
  categories,
  display,
  isExpanded,
  onToggleExpanded,
}: {
  cluster: readonly ReversalGroup[]
  categories: readonly FinanceCategory[]
  display: FinanceMoneyDisplay
  isExpanded: (transactionId: string) => boolean
  onToggleExpanded: (transactionId: string) => void
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border">
      {cluster.map((group: ReversalGroup, index) => {
        const transaction = group.original
        const isPair = Boolean(group.reversal)
        const expanded = isExpanded(transaction.id)
        const isLastRow = index === cluster.length - 1

        return (
          <div
            key={transaction.id}
            className={cn(!isLastRow && "border-b border-border/60")}
          >
            <TransactionMovementRow
              transaction={transaction}
              categories={categories}
              display={display}
              partial={group.isPartial}
              paired={isPair}
              showChevron={isPair}
              trailing={
                group.isOrphan && transaction.linkedTransactionId ? (
                  <OrphanOriginalLink
                    transactionId={transaction.linkedTransactionId}
                  />
                ) : undefined
              }
              onPress={
                isPair ? () => onToggleExpanded(transaction.id) : undefined
              }
              href={
                isPair
                  ? undefined
                  : APP_ROUTES.app.financeTransaction(transaction.id)
              }
            />
            {isPair && group.reversal && expanded ? (
              <div className="flex flex-col gap-1 px-2 pb-2">
                <ReversalLeg
                  leg={transaction}
                  roleLabel="Original"
                  display={display}
                  isLast={false}
                />
                <ReversalLeg
                  leg={group.reversal}
                  roleLabel="Reversa"
                  display={display}
                  isLast={true}
                />
              </div>
            ) : null}
          </div>
        )
      })}
    </div>
  )
}

/** Un día del mes: su neto y las filas de sus movimientos. */
export function MonthDay({
  day,
  categories,
  display,
  isExpanded,
  onToggleExpanded,
}: MonthDayProps) {
  return (
    <section
      data-day-key={day.dateKey}
      aria-label={day.label}
      className="flex flex-col gap-2 px-2 pb-3 md:px-0"
    >
      <h4 className="flex items-center justify-between gap-3 px-2">
        <span className="text-xs text-muted-foreground">{day.label}</span>
        <p
          className={cn(
            "text-xs font-medium tabular-nums",
            day.net === 0 && "text-muted-foreground"
          )}
        >
          <Money value={day.net} display={display} showSign tone="auto" />
        </p>
      </h4>
      <div className="flex flex-col gap-2">
        {clusterDayRows(day.rows).map((cluster) => (
          <DayCluster
            key={cluster[0]?.original.id}
            cluster={cluster}
            categories={categories}
            display={display}
            isExpanded={isExpanded}
            onToggleExpanded={onToggleExpanded}
          />
        ))}
      </div>
    </section>
  )
}
