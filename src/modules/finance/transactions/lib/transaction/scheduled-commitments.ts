import { format } from "date-fns"

import type {
  FinanceLoan,
  FinanceSubscriptionUpcomingCharge,
} from "@/src/modules/finance/shared/types/entities.types"
import {
  isoMonthBounds,
  isMonthInRange,
  nextMonthKey,
  parseMonthKey,
  type MonthKey,
} from "@/src/modules/finance/shared/lib/ledger/timeline/month-window"

export type ScheduledCommitmentKind = "LOAN" | "SUBSCRIPTION"

/** One known future charge shown in the month without touching its totals. */
export type ScheduledCommitment = {
  id: string
  kind: ScheduledCommitmentKind
  referenceId: string
  name: string
  amount: string
  currency: string
  /** Date-only `YYYY-MM-DD`; it is the day the charge is due. */
  date: string
  hasPaymentMethod: boolean
}

/** Next pending instalment of every active loan, from `fromDate` onward. */
export function loanCommitments({
  loans,
  fromDate,
}: {
  loans: readonly FinanceLoan[]
  fromDate: string
}): ScheduledCommitment[] {
  return loans.flatMap((loan) => {
    if (
      !loan.isActive ||
      loan.paidInstallments >= loan.totalInstallments ||
      loan.nextDueDate.slice(0, 10) < fromDate
    ) {
      return []
    }
    return [
      {
        id: `loan:${loan.id}`,
        kind: "LOAN" as const,
        referenceId: loan.id,
        name: loan.lenderName,
        amount: loan.installmentAmount,
        currency: loan.currency,
        date: loan.nextDueDate.slice(0, 10),
        hasPaymentMethod: loan.accountId !== null,
      },
    ]
  })
}

/** Charges returned by the subscriptions upcoming endpoint, one per occurrence. */
export function subscriptionCommitments(
  charges: readonly FinanceSubscriptionUpcomingCharge[]
): ScheduledCommitment[] {
  return charges.map((charge) => ({
    id: charge.id,
    kind: "SUBSCRIPTION" as const,
    referenceId: charge.subscriptionId,
    name: charge.name,
    amount: charge.amount,
    currency: charge.currency,
    date: charge.date.slice(0, 10),
    hasPaymentMethod: charge.paymentMethod !== null,
  }))
}

/** Current and next calendar months where scheduled notices are allowed. */
export function scheduledMonths(
  currentMonthKey: MonthKey
): readonly [MonthKey, MonthKey] {
  return [currentMonthKey, nextMonthKey(currentMonthKey)]
}

/** Keeps only the commitments due in any of the allowed `YYYY-MM` months. */
export function commitmentsInMonths(
  commitments: readonly ScheduledCommitment[],
  months: readonly MonthKey[]
): ScheduledCommitment[] {
  const allowed = new Set(months)
  return commitments.filter((commitment) =>
    allowed.has(commitment.date.slice(0, 7))
  )
}

export type ScheduledMonthsWindow = {
  readonly months: readonly [MonthKey, MonthKey]
  readonly dateFrom: string
  readonly dateTo: string
}

/** Inclusive subscription window: from today (or visible start) to next month end. */
export function scheduledMonthsWindow({
  currentMonthKey,
  today,
  visibleFrom,
}: {
  currentMonthKey: MonthKey
  today: string
  visibleFrom: string
}): ScheduledMonthsWindow {
  const months = scheduledMonths(currentMonthKey)
  const current = parseMonthKey(months[0])
  const next = parseMonthKey(months[1])
  const currentStart = isoMonthBounds(current.year, current.month).dateFrom
  const nextEnd = isoMonthBounds(next.year, next.month).dateTo
  const afterToday = today > currentStart ? today : currentStart
  const dateFrom = visibleFrom > afterToday ? visibleFrom : afterToday
  return { months, dateFrom, dateTo: nextEnd }
}

export type ScheduledMonthsQuery = {
  readonly today: string
  readonly hasVisibleMonth: boolean
  readonly dateFrom: string
  readonly dateTo: string
}

export function resolveScheduledMonthsQuery({
  currentMonthKey,
  today,
  range,
}: {
  currentMonthKey: MonthKey
  today: string
  range: { from: Date; to: Date }
}): ScheduledMonthsQuery {
  const window = scheduledMonthsWindow({
    currentMonthKey,
    today,
    visibleFrom: format(range.from, "yyyy-MM-dd"),
  })
  return {
    today,
    hasVisibleMonth: window.months.some((month) =>
      isMonthInRange(range, month)
    ),
    dateFrom: window.dateFrom,
    dateTo: window.dateTo,
  }
}

/** Loan and subscription commitments due from today in current or next month. */
export function scheduledCommitmentsForMonths({
  loans,
  charges,
  currentMonthKey,
  today,
}: {
  loans: readonly FinanceLoan[]
  charges: readonly FinanceSubscriptionUpcomingCharge[]
  currentMonthKey: MonthKey
  today: string
}): ScheduledCommitment[] {
  return commitmentsInMonths(
    [
      ...loanCommitments({ loans, fromDate: today }),
      ...subscriptionCommitments(charges),
    ],
    scheduledMonths(currentMonthKey)
  ).filter((commitment) => commitment.date >= today)
}

/** Commitments grouped by `YYYY-MM`, each month ordered by date and name. */
export function groupCommitmentsByMonth(
  commitments: readonly ScheduledCommitment[]
): Map<string, ScheduledCommitment[]> {
  const byMonth = new Map<string, ScheduledCommitment[]>()
  for (const commitment of commitments) {
    const month = commitment.date.slice(0, 7)
    const group = byMonth.get(month) ?? []
    group.push(commitment)
    byMonth.set(month, group)
  }
  for (const group of byMonth.values()) {
    group.sort(
      (left, right) =>
        left.date.localeCompare(right.date) ||
        left.name.localeCompare(right.name)
    )
  }
  return byMonth
}

export function scheduledCommitmentDescription(
  commitment: Pick<ScheduledCommitment, "kind" | "hasPaymentMethod">
): string {
  const kindLabel =
    commitment.kind === "LOAN" ? "Cuota de préstamo" : "Suscripción"
  if (commitment.hasPaymentMethod) {
    return kindLabel
  }
  return `${kindLabel} · Sin método de pago`
}
