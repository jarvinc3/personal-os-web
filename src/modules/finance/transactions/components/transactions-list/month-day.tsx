"use client"

import Link from "next/link"

import { Money } from "@/src/modules/finance/shared/components/money"
import type { TimelineDay } from "@/src/modules/finance/shared/lib/ledger/timeline/group-transactions-timeline"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { recordOptionsToRowActions } from "@/src/modules/finance/shared/lib/actions/record-option-actions"
import { RowActionSurface } from "@/src/shared/components/lists/row-actions"
import type { FinanceCategory } from "@/src/modules/finance/shared/types/entities.types"
import { TransactionMovementRow } from "@/src/modules/finance/transactions/components/transaction-detail/transaction-movement-row"
import { ReversalLeg } from "@/src/modules/finance/transactions/components/transactions-list/reversal-leg"
import { ScheduledCommitments } from "@/src/modules/finance/transactions/components/transactions-list/scheduled-commitments"
import type { TransactionRowActions } from "@/src/modules/finance/transactions/hooks/row-actions/use-transaction-row-actions"
import type { TransactionSelectionMode } from "@/src/modules/finance/transactions/hooks/use-transaction-selection"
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
  selection: TransactionSelectionMode
  rowActions: TransactionRowActions
  isExpanded: (transactionId: string) => boolean
  onToggleExpanded: (transactionId: string) => void
}

type RowHandlers = {
  categories: readonly FinanceCategory[]
  display: FinanceMoneyDisplay
  selection: TransactionSelectionMode
  rowActions: TransactionRowActions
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

/**
 * Una fila del día: el movimiento, o el par original y reversa cuando se
 * expande. Elegida, la fila no navega ni se expande: marca el movimiento.
 */
function DayClusterRow({
  group,
  categories,
  display,
  selection,
  rowActions,
  isExpanded,
  onToggleExpanded,
}: RowHandlers & { group: ReversalGroup }) {
  const transaction = group.original
  const isPair = Boolean(group.reversal)
  const expanded = isExpanded(transaction.id)
  const selecting = selection.active
  // En modo selección la fila no ofrece enlaces ni expande el par.
  const orphanLinkId =
    !selecting && group.isOrphan ? transaction.linkedTransactionId : null
  const orphanLink = orphanLinkId ? (
    <OrphanOriginalLink transactionId={orphanLinkId} />
  ) : undefined
  const reversalLeg = !selecting && expanded ? group.reversal : undefined

  let onPress: (() => void) | undefined
  let href: string | undefined
  if (selecting) {
    onPress = () => selection.toggle(transaction.id)
  } else if (isPair) {
    onPress = () => onToggleExpanded(transaction.id)
  } else {
    href = APP_ROUTES.app.financeTransaction(transaction.id)
  }

  const row = (
    <TransactionMovementRow
      transaction={transaction}
      categories={categories}
      display={display}
      partial={group.isPartial}
      paired={isPair}
      showChevron={isPair && !selecting}
      trailing={orphanLink}
      onPress={onPress}
      href={href}
      selection={
        selecting
          ? { selected: selection.selectedIds.includes(transaction.id) }
          : undefined
      }
    />
  )

  return (
    <>
      {selecting ? (
        row
      ) : (
        // Mantener presionada la fila abre su menú; «Seleccionar» empieza la
        // selección con este movimiento ya marcado.
        <RowActionSurface
          actions={recordOptionsToRowActions(
            rowActions.optionsFor(transaction)
          )}
          onSelectRow={() => selection.startWith(transaction.id)}
        >
          {row}
        </RowActionSurface>
      )}
      {reversalLeg ? (
        <div className="flex flex-col gap-2">
          <ReversalLeg
            leg={transaction}
            roleLabel="Original"
            display={display}
            isLast={false}
          />
          <ReversalLeg
            leg={reversalLeg}
            roleLabel="Reversa"
            display={display}
            isLast={true}
          />
        </div>
      ) : null}
    </>
  )
}

function DayCluster({
  cluster,
  ...handlers
}: RowHandlers & { cluster: readonly ReversalGroup[] }) {
  return (
    <div className="flex flex-col gap-2">
      {cluster.map((group) => (
        <DayClusterRow key={group.original.id} group={group} {...handlers} />
      ))}
    </div>
  )
}

export function MonthDay({
  day,
  categories,
  display,
  selection,
  rowActions,
  isExpanded,
  onToggleExpanded,
}: MonthDayProps) {
  return (
    <section
      data-day-key={day.dateKey}
      aria-label={day.label}
      className="flex flex-col gap-2 px-2 pb-3 md:px-0 bg-input/30 py-2"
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
        {day.commitments.length > 0 ? (
          <ScheduledCommitments
            commitments={day.commitments}
            display={display}
          />
        ) : null}
        {clusterDayRows(day.rows).map((cluster) => (
          <DayCluster
            key={cluster[0]?.original.id}
            cluster={cluster}
            categories={categories}
            display={display}
            selection={selection}
            rowActions={rowActions}
            isExpanded={isExpanded}
            onToggleExpanded={onToggleExpanded}
          />
        ))}
      </div>
    </section>
  )
}
