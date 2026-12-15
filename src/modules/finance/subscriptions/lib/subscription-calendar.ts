import {
  addDays,
  differenceInCalendarDays,
  startOfDay,
  startOfWeek,
} from "date-fns"

import {
  roundDecimal,
  sumDecimals,
} from "@/src/modules/finance/shared/lib/money/decimal"
import { formatFinanceMoney } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceSubscriptionUpcomingCharge } from "@/src/modules/finance/shared/types/entities.types"
import type { WeekStartsOn } from "@/src/modules/settings/types/profile.types"

const DAYS_PER_WEEK = 7

const WEEKDAY_LABELS_MONDAY_FIRST = [
  "LUN",
  "MAR",
  "MIÉ",
  "JUE",
  "VIE",
  "SÁB",
  "DOM",
] as const

function weekdayOffset(weekStartsOn: WeekStartsOn): number {
  if (weekStartsOn === 0) {
    return 6
  }
  if (weekStartsOn === 6) {
    return 5
  }
  return 0
}

/** Weekday headers in the order the profile starts the week. */
export function subscriptionWeekdayLabels(
  weekStartsOn: WeekStartsOn
): string[] {
  const offset = weekdayOffset(weekStartsOn)
  return [
    ...WEEKDAY_LABELS_MONDAY_FIRST.slice(offset),
    ...WEEKDAY_LABELS_MONDAY_FIRST.slice(0, offset),
  ]
}

export type SubscriptionCalendarDay = {
  /** ISO date (`YYYY-MM-DD`). */
  date: string
  /** Day of the month, also painted muted on padding cells. */
  dayNumber: number
  inMonth: boolean
  isToday: boolean
  /** Inside the warning window: the day gets a ring. */
  inWindow: boolean
  charges: FinanceSubscriptionUpcomingCharge[]
}

export type SubscriptionCalendarWeek = {
  id: string
  days: SubscriptionCalendarDay[]
}

/** ISO date (`YYYY-MM-DD`) of a calendar day. */
export function subscriptionDateKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

/**
 * Weeks of a month with the charges of each day. Padding cells of the
 * neighbouring months keep their day number for depth, without charges.
 */
export function subscriptionCalendarWeeks(input: {
  year: number
  month: number
  charges: readonly FinanceSubscriptionUpcomingCharge[]
  today: Date
  windowDays: number
  weekStartsOn: WeekStartsOn
}): SubscriptionCalendarWeek[] {
  const monthStart = new Date(input.year, input.month - 1, 1)
  const monthEnd = new Date(input.year, input.month, 0)
  const today = startOfDay(input.today)
  const byDay = new Map<string, FinanceSubscriptionUpcomingCharge[]>()
  for (const charge of input.charges) {
    const day = byDay.get(charge.date)
    if (day) {
      day.push(charge)
      continue
    }
    byDay.set(charge.date, [charge])
  }

  const weeks: SubscriptionCalendarWeek[] = []
  let cursor = startOfWeek(monthStart, { weekStartsOn: input.weekStartsOn })
  while (cursor.getTime() <= monthEnd.getTime()) {
    const days: SubscriptionCalendarDay[] = []
    for (let offset = 0; offset < DAYS_PER_WEEK; offset += 1) {
      const date = addDays(cursor, offset)
      const inMonth =
        date.getTime() >= monthStart.getTime() &&
        date.getTime() <= monthEnd.getTime()
      const key = subscriptionDateKey(date)
      const daysUntilCharge = differenceInCalendarDays(startOfDay(date), today)
      days.push({
        date: key,
        dayNumber: date.getDate(),
        inMonth,
        isToday: inMonth && daysUntilCharge === 0,
        inWindow:
          inMonth &&
          daysUntilCharge >= 0 &&
          daysUntilCharge <= input.windowDays,
        charges: inMonth ? (byDay.get(key) ?? []) : [],
      })
    }
    weeks.push({ id: subscriptionDateKey(cursor), days })
    cursor = addDays(cursor, DAYS_PER_WEEK)
  }
  return weeks
}

export type SubscriptionDayLogos = {
  /** One or two logos to paint; with three or more charges only the first. */
  logos: FinanceSubscriptionUpcomingCharge[]
  /** Number of charges left out behind the badge. */
  more: number
}

/** Logos of a day cell: both for two charges, one plus a counter above two. */
export function subscriptionDayLogos(
  charges: readonly FinanceSubscriptionUpcomingCharge[]
): SubscriptionDayLogos {
  if (charges.length <= 2) {
    return { logos: [...charges], more: 0 }
  }
  return { logos: [charges[0]!], more: charges.length - 1 }
}

export type SubscriptionMonthSummary = {
  count: number
  /** Total in the base currency, or null when the month mixes currencies. */
  total: string | null
  currency: string
}

/**
 * Charges of one month. Amounts of different currencies are never added on
 * the client, so a mixed month only reports its count.
 */
export function subscriptionChargeSummary(input: {
  charges: readonly FinanceSubscriptionUpcomingCharge[]
  baseCurrency: string
}): SubscriptionMonthSummary {
  const currencies = new Set(input.charges.map((charge) => charge.currency))
  if (currencies.size > 1) {
    return {
      count: input.charges.length,
      total: null,
      currency: input.baseCurrency,
    }
  }
  const total = roundDecimal(
    sumDecimals(input.charges.map((charge) => charge.amount))
  )
  return {
    count: input.charges.length,
    total: total.toFixed(2),
    currency: input.charges[0]?.currency ?? input.baseCurrency,
  }
}

export function subscriptionChargeSummaryLabel(input: {
  summary: SubscriptionMonthSummary
  showCents: boolean
  locale: string
}): string {
  const charges = `${input.summary.count} cobro${input.summary.count === 1 ? "" : "s"}`
  if (input.summary.total === null) {
    return charges
  }
  return `${charges} · ${formatFinanceMoney(input.summary.total, {
    currency: input.summary.currency,
    showCents: input.showCents,
    compactNumbers: false,
    locale: input.locale,
  })}`
}

export type SubscriptionCurrencyTotal = {
  currency: string
  total: string
  count: number
}

/** Charges of the month added per currency; currencies are never converted. */
export function subscriptionChargesByCurrency(
  charges: readonly FinanceSubscriptionUpcomingCharge[]
): SubscriptionCurrencyTotal[] {
  const byCurrency = new Map<string, FinanceSubscriptionUpcomingCharge[]>()
  for (const charge of charges) {
    const existing = byCurrency.get(charge.currency)
    if (existing) {
      existing.push(charge)
      continue
    }
    byCurrency.set(charge.currency, [charge])
  }
  return [...byCurrency.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([currency, items]) => ({
      currency,
      total: roundDecimal(
        sumDecimals(items.map((item) => item.amount))
      ).toFixed(2),
      count: items.length,
    }))
}

export type SubscriptionMonthOverview = {
  summary: SubscriptionMonthSummary
  byCurrency: SubscriptionCurrencyTotal[]
}

/** Totals of one month: overall summary and the split per currency. */
export function subscriptionMonthOverview(input: {
  charges: readonly FinanceSubscriptionUpcomingCharge[]
  baseCurrency: string
}): SubscriptionMonthOverview {
  return {
    summary: subscriptionChargeSummary(input),
    byCurrency: subscriptionChargesByCurrency(input.charges),
  }
}
