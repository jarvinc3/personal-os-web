import assert from "node:assert/strict"
import { describe, it } from "node:test"

import type { FinanceSubscriptionUpcomingCharge } from "@/src/modules/finance/shared/types/entities.types"
import {
  subscriptionCalendarWeeks,
  subscriptionChargeSummary,
  subscriptionChargeSummaryLabel,
  subscriptionChargesByCurrency,
  subscriptionDayLogos,
  subscriptionMonthOverview,
  subscriptionWeekdayLabels,
} from "./subscription-calendar.ts"

function charge(
  date: string,
  overrides: Partial<FinanceSubscriptionUpcomingCharge> = {}
): FinanceSubscriptionUpcomingCharge {
  return {
    id: `${date}-${overrides.subscriptionId ?? "sub-1"}`,
    subscriptionId: "sub-1",
    name: "Netflix",
    logoUrl: null,
    amount: "100.00",
    currency: "DOP",
    date,
    daysUntil: 0,
    paymentMethod: null,
    ...overrides,
  }
}

describe("subscriptionWeekdayLabels", () => {
  it("orders the weekdays from the profile preference", () => {
    assert.deepEqual(subscriptionWeekdayLabels(1), [
      "LUN",
      "MAR",
      "MIÉ",
      "JUE",
      "VIE",
      "SÁB",
      "DOM",
    ])
    assert.equal(subscriptionWeekdayLabels(0)[0], "DOM")
    assert.equal(subscriptionWeekdayLabels(6)[0], "SÁB")
  })
})

describe("subscriptionCalendarWeeks", () => {
  it("lays October 2026 in weeks that start on Monday", () => {
    const weeks = subscriptionCalendarWeeks({
      year: 2026,
      month: 10,
      charges: [charge("2026-10-14"), charge("2026-10-15")],
      today: new Date(2026, 9, 14),
      windowDays: 5,
      weekStartsOn: 1,
    })

    assert.equal(weeks.length, 5)
    assert.equal(weeks[0]?.days[0]?.dayNumber, 28)
    assert.equal(weeks[0]?.days[0]?.inMonth, false)
    assert.equal(weeks[0]?.days[0]?.charges.length, 0)
    assert.equal(weeks[0]?.days[3]?.dayNumber, 1)
    const fourteenth = weeks[2]?.days[2]
    assert.equal(fourteenth?.date, "2026-10-14")
    assert.equal(fourteenth?.isToday, true)
    assert.equal(fourteenth?.inWindow, true)
    assert.equal(fourteenth?.charges.length, 1)
    const twentieth = weeks[3]?.days[1]
    assert.equal(twentieth?.inWindow, false)
  })

  it("keeps the days of the neighbouring months as padding cells", () => {
    const weeks = subscriptionCalendarWeeks({
      year: 2026,
      month: 10,
      charges: [],
      today: new Date(2026, 9, 14),
      windowDays: 5,
      weekStartsOn: 1,
    })
    const days = weeks.flatMap((week) => week.days)
    assert.equal(days.filter((day) => day.inMonth).length, 31)
    assert.deepEqual(
      days.filter((day) => !day.inMonth).map((day) => day.dayNumber),
      [28, 29, 30, 1]
    )
  })

  it("dos cobros el mismo dia caen en la misma celda", () => {
    const weeks = subscriptionCalendarWeeks({
      charges: [
        charge("2026-10-14"),
        charge("2026-10-14", { subscriptionId: "sub-2" }),
      ],
      year: 2026,
      month: 10,
      today: new Date(2026, 9, 1),
      weekStartsOn: 1,
      windowDays: 5,
    })
    const days = weeks.flatMap((week) => week.days)
    const day = days.find((entry) => entry.date === "2026-10-14")

    assert.equal(day?.charges.length, 2)
  })
})

describe("subscriptionDayLogos", () => {
  it("shows one logo for one charge and both when stacked", () => {
    assert.equal(subscriptionDayLogos([charge("2026-10-14")]).logos.length, 1)
    const pair = subscriptionDayLogos([
      charge("2026-10-14"),
      charge("2026-10-14", { subscriptionId: "sub-2" }),
    ])
    assert.equal(pair.logos.length, 2)
    assert.equal(pair.more, 0)
  })

  it("shows the first logo and counts the rest when there are more than two", () => {
    const overflow = subscriptionDayLogos([
      charge("2026-10-14"),
      charge("2026-10-14", { subscriptionId: "sub-2" }),
      charge("2026-10-14", { subscriptionId: "sub-3" }),
      charge("2026-10-14", { subscriptionId: "sub-4" }),
    ])

    assert.equal(overflow.logos.length, 1)
    assert.equal(overflow.more, 3)
  })
})

describe("subscriptionChargesByCurrency", () => {
  it("adds the month per currency without converting", () => {
    assert.deepEqual(
      subscriptionChargesByCurrency([
        charge("2026-10-14", { amount: "100.00" }),
        charge("2026-10-15", { amount: "50.00" }),
        charge("2026-10-16", { currency: "USD", amount: "10.00" }),
      ]),
      [
        { currency: "DOP", total: "150.00", count: 2 },
        { currency: "USD", total: "10.00", count: 1 },
      ]
    )
  })
})

describe("subscriptionMonthOverview", () => {
  it("combines the month summary with the split per currency", () => {
    const overview = subscriptionMonthOverview({
      charges: [
        charge("2026-10-14", { amount: "100.00" }),
        charge("2026-10-15", { currency: "USD", amount: "10.00" }),
      ],
      baseCurrency: "DOP",
    })

    assert.equal(overview.summary.count, 2)
    assert.equal(overview.summary.total, null)
    assert.equal(overview.byCurrency.length, 2)
  })
})

describe("subscriptionChargeSummary", () => {
  it("adds the charges of one currency", () => {
    const summary = subscriptionChargeSummary({
      charges: [charge("2026-10-14"), charge("2026-10-15")],
      baseCurrency: "DOP",
    })
    assert.deepEqual(summary, { count: 2, total: "200.00", currency: "DOP" })
  })

  it("un mes sin cobros queda en cero", () => {
    const summary = subscriptionChargeSummary({
      charges: [],
      baseCurrency: "DOP",
    })

    assert.deepEqual(summary, { count: 0, total: "0.00", currency: "DOP" })
  })

  it("adds cent amounts without float drift", () => {
    const summary = subscriptionChargeSummary({
      charges: [
        charge("2026-10-14", { amount: "0.10" }),
        charge("2026-10-15", { amount: "0.20" }),
      ],
      baseCurrency: "DOP",
    })
    assert.deepEqual(summary, { count: 2, total: "0.30", currency: "DOP" })
  })

  it("only counts when the month mixes currencies", () => {
    const summary = subscriptionChargeSummary({
      charges: [
        charge("2026-10-14"),
        charge("2026-10-15", { currency: "USD" }),
      ],
      baseCurrency: "DOP",
    })
    assert.deepEqual(summary, { count: 2, total: null, currency: "DOP" })
    assert.equal(
      subscriptionChargeSummaryLabel({
        summary,
        showCents: false,
        locale: "es-DO",
      }),
      "2 cobros"
    )
  })

  it("labels the count with the total", () => {
    const summary = subscriptionChargeSummary({
      charges: [charge("2026-10-14")],
      baseCurrency: "DOP",
    })
    assert.equal(
      subscriptionChargeSummaryLabel({
        summary,
        showCents: false,
        locale: "es-DO",
      }),
      "1 cobro · DOP $100"
    )
  })
})
