"use client"

import { TransactionMovementRow } from "@/src/modules/finance/transactions/components/transaction-detail/transaction-movement-row"
import type { TimelineMonth } from "@/src/modules/finance/shared/lib/ledger/group-transactions-timeline"
import {
  formatCalendarDate,
  formatFinanceDateTimeLabel,
} from "@/src/modules/finance/shared/lib/ledger/ledger-form"
import { Money } from "@/src/modules/finance/shared/components/money"
import type { ReversalGroup } from "@/src/modules/finance/transactions/lib/transaction/group-reversals"
import type { ScheduledCommitment } from "@/src/modules/finance/transactions/lib/transaction/scheduled-commitments"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import {
  displayedMovementSign,
  isInactiveTransactionStatus,
  isTransferTransaction,
  movementSideMoney,
} from "@/src/modules/finance/shared/lib/ledger/transactions-query"
import type {
  FinanceCategory,
  FinanceTransaction,
} from "@/src/modules/finance/shared/types/entities.types"
import { Badge } from "@/src/shared/components/ui/badge"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
  ItemValue,
} from "@/src/shared/components/ui/item"
import { LinkPendingOverlay } from "@/src/shared/components/shell/navigation-pending"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { cn } from "@/src/shared/lib/utils"
import { CalendarDaysIcon, Undo2Icon } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useState } from "react"

type FinanceMonthSectionProps = {
  month: TimelineMonth
  categories: FinanceCategory[]
  display: FinanceMoneyDisplay
  isActive: boolean
  scheduled: readonly ScheduledCommitment[]
  stickyOffset: number
}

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

/** Purchases stand alone. Legs of the same transfer stay in one card. */
function clusterDayRows(rows: readonly ReversalGroup[]): ReversalGroup[][] {
  const clusters: ReversalGroup[][] = []
  for (const row of rows) {
    const groupId = row.original.transferGroupId
    const current = clusters[clusters.length - 1]
    const currentId = current?.[0]?.original.transferGroupId
    if (
      groupId &&
      current &&
      currentId === groupId &&
      isTransferTransaction(row.original) &&
      current.every((item) => isTransferTransaction(item.original))
    ) {
      current.push(row)
      continue
    }
    clusters.push([row])
  }
  return clusters
}

function ReversalLeg({ leg, roleLabel, display, isLast }: ReversalLegProps) {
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
          {
            <span
              className={cn(isInactive && "text-muted-foreground line-through")}
            >
              <Money
                value={side.amount}
                display={{ ...display, currency: side.currency }}
                sign={sign ?? undefined}
                tone="auto"
              />
            </span>
          }
        </span>
        <LinkPendingOverlay />
      </ItemActions>
    </Item>
  )
}

function ScheduledCommitments({
  commitments,
  display,
}: {
  commitments: readonly ScheduledCommitment[]
  display: FinanceMoneyDisplay
}) {
  if (commitments.length === 0) {
    return null
  }

  return (
    <div className="flex flex-col gap-2 px-2 py-3 md:px-0">
      {commitments.map((commitment) => (
        <div
          key={commitment.id}
          className="overflow-hidden rounded-2xl border border-border"
        >
          <Item
            render={
              <Link
                href={
                  commitment.kind === "LOAN"
                    ? APP_ROUTES.app.financeLoan(commitment.referenceId)
                    : APP_ROUTES.app.financeSubscription(commitment.referenceId)
                }
              />
            }
          >
            <ItemMedia variant="icon">
              <CalendarDaysIcon />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{commitment.name}</ItemTitle>
            </ItemContent>
            <ItemActions>
              <ItemValue className="max-w-[45vw] truncate text-xs md:max-w-[22rem] md:text-right">
                {`${commitment.kind === "LOAN" ? "Cuota de préstamo" : "Suscripción"} · ${formatCalendarDate(commitment.date, display.locale)}${commitment.hasPaymentMethod ? "" : " · Sin método de pago"}`}
              </ItemValue>
              <span className="flex flex-col items-end gap-1">
                <Money
                  value={commitment.amount}
                  display={{ ...display, currency: commitment.currency }}
                />
                <Badge variant="warning">Programado</Badge>
              </span>
              <LinkPendingOverlay />
            </ItemActions>
          </Item>
        </div>
      ))}
    </div>
  )
}

export function FinanceMonthSection({
  month,
  categories,
  display,
  isActive,
  scheduled,
  stickyOffset,
}: FinanceMonthSectionProps) {
  const [expandedIds, setExpandedIds] = useState<ReadonlySet<string>>(new Set())
  const headingId = `month-label-${month.key}`

  function toggleExpanded(transactionId: string) {
    setExpandedIds((current) => {
      const next = new Set(current)
      if (next.has(transactionId)) {
        next.delete(transactionId)
      } else {
        next.add(transactionId)
      }
      return next
    })
  }

  return (
    <section
      data-month-key={month.key}
      aria-labelledby={headingId}
      style={{ scrollMarginTop: stickyOffset }}
      className="flex flex-col"
    >
      <div className="relative h-24 overflow-hidden">
        <Image
          src={month.bannerSrc}
          alt=""
          fill
          sizes="(max-width: 640px) 100vw, 20rem"
          className="object-cover"
          priority={isActive}
        />
        <div className="absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1">
          <h2
            id={headingId}
            className="rounded-full bg-black/55 px-4 py-1 text-sm font-medium text-white shadow-sm"
          >
            {month.label}
          </h2>
          {scheduled.length === 0 &&
          month.weeks.every((week) => week.days.length === 0) ? (
            <p className="rounded-full bg-black/40 px-3 py-0.5 text-[11px] text-white/80">
              Sin movimientos
            </p>
          ) : null}
        </div>
      </div>

      <ScheduledCommitments commitments={scheduled} display={display} />

      {month.weeks.map((week) => {
        return (
          <section
            key={week.id}
            aria-label={week.label}
            className="flex flex-col gap-2"
          >
            <h3
              className={cn(
                "bg-input/30 py-2 text-center text-sm text-muted-foreground"
              )}
            >
              {week.label}
            </h3>
            {week.days.map((day) => (
              <section
                key={day.dateKey}
                data-day-key={day.dateKey}
                aria-label={day.label}
                className="flex flex-col gap-2 px-2 pb-3 md:px-0"
              >
                <h4 className="flex items-center justify-between gap-3 px-2">
                  <span className="text-xs text-muted-foreground">
                    {day.label}
                  </span>
                  <p
                    className={cn(
                      "text-xs font-medium tabular-nums",
                      day.net === 0 && "text-muted-foreground"
                    )}
                  >
                    <Money
                      value={day.net}
                      display={display}
                      showSign
                      tone="auto"
                    />
                  </p>
                </h4>
                <div className="flex flex-col gap-2">
                  {clusterDayRows(day.rows).map((cluster) => (
                    <div
                      key={cluster[0]?.original.id}
                      className="overflow-hidden rounded-2xl border border-border"
                    >
                      {cluster.map((group: ReversalGroup, index) => {
                        const transaction = group.original
                        const isPair = Boolean(group.reversal)
                        const isExpanded = expandedIds.has(transaction.id)
                        const isLastRow = index === cluster.length - 1
                        return (
                          <div
                            key={transaction.id}
                            className={cn(
                              !isLastRow && "border-b border-border/60"
                            )}
                          >
                            <TransactionMovementRow
                              transaction={transaction}
                              categories={categories}
                              display={display}
                              partial={group.isPartial}
                              paired={isPair}
                              showChevron={isPair}
                              trailing={
                                group.isOrphan &&
                                transaction.linkedTransactionId ? (
                                  <Link
                                    href={APP_ROUTES.app.financeTransaction(
                                      transaction.linkedTransactionId
                                    )}
                                    className="relative inline-flex items-center gap-1 text-xs font-medium text-info hover:underline"
                                  >
                                    <Undo2Icon
                                      className="size-3.5"
                                      aria-hidden
                                    />
                                    Ver original
                                    <LinkPendingOverlay spinnerClassName="size-3" />
                                  </Link>
                                ) : undefined
                              }
                              onPress={
                                isPair
                                  ? () => toggleExpanded(transaction.id)
                                  : undefined
                              }
                              href={
                                isPair
                                  ? undefined
                                  : APP_ROUTES.app.financeTransaction(
                                      transaction.id
                                    )
                              }
                            />
                            {isPair && group.reversal && isExpanded ? (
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
                  ))}
                </div>
              </section>
            ))}
          </section>
        )
      })}
    </section>
  )
}
