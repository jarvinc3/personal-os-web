"use client"

import { useState } from "react"

import type { TimelineMonth } from "@/src/modules/finance/shared/lib/ledger/timeline/group-transactions-timeline"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceCategory } from "@/src/modules/finance/shared/types/entities.types"
import { MonthBanner } from "@/src/modules/finance/transactions/components/transactions-list/month-banner"
import { MonthDay } from "@/src/modules/finance/transactions/components/transactions-list/month-day"
import { ScheduledCommitments } from "@/src/modules/finance/transactions/components/transactions-list/scheduled-commitments"
import type { TransactionRowActions } from "@/src/modules/finance/transactions/hooks/row-actions/use-transaction-row-actions"
import type { TransactionSelectionMode } from "@/src/modules/finance/transactions/hooks/use-transaction-selection"
import type { ScheduledCommitment } from "@/src/modules/finance/transactions/lib/transaction/scheduled-commitments"
import { cn } from "@/src/shared/lib/utils"

type FinanceMonthSectionProps = {
  month: TimelineMonth
  categories: FinanceCategory[]
  display: FinanceMoneyDisplay
  isActive: boolean
  scheduled: readonly ScheduledCommitment[]
  selection: TransactionSelectionMode
  rowActions: TransactionRowActions
  stickyOffset: number
}

export function FinanceMonthSection({
  month,
  categories,
  display,
  isActive,
  scheduled,
  selection,
  rowActions,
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

  const hasRows =
    scheduled.length > 0 || month.weeks.some((week) => week.days.length > 0)

  return (
    <section
      data-month-key={month.key}
      aria-labelledby={headingId}
      style={{ scrollMarginTop: stickyOffset }}
      className="flex flex-col"
    >
      <MonthBanner
        month={month}
        headingId={headingId}
        isActive={isActive}
        hasRows={hasRows}
      />

      <ScheduledCommitments commitments={scheduled} display={display} />

      {month.weeks.map((week) => (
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
            <MonthDay
              key={day.dateKey}
              day={day}
              categories={categories}
              display={display}
              selection={selection}
              rowActions={rowActions}
              isExpanded={(transactionId) => expandedIds.has(transactionId)}
              onToggleExpanded={toggleExpanded}
            />
          ))}
        </section>
      ))}
    </section>
  )
}
