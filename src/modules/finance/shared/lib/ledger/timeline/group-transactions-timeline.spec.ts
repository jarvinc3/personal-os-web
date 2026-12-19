import assert from "node:assert/strict"
import { describe, it } from "node:test"

import type { FinanceTransaction } from "../../../types/entities.types.ts"
import type { ScheduledCommitment } from "@/src/modules/finance/transactions/lib/transaction/scheduled-commitments"
import { buildTimelineMonths as buildTimeline } from "./group-transactions-timeline.ts"
import type { MonthKey, YearMonth } from "./month-window.ts"

function buildTimelineMonths(
  months: YearMonth[],
  items: FinanceTransaction[],
  commitmentsByMonth?: ReadonlyMap<MonthKey, readonly ScheduledCommitment[]>
) {
  return buildTimeline({
    months,
    items,
    commitmentsByMonth,
    weekStartsOn: 0,
    locale: "es-DO",
  })
}

function commitment(
  partial: Partial<ScheduledCommitment> &
    Pick<ScheduledCommitment, "id" | "date">
): ScheduledCommitment {
  return {
    kind: "SUBSCRIPTION",
    referenceId: "sub-1",
    name: "Spotify",
    amount: "5.99",
    currency: "USD",
    hasPaymentMethod: true,
    ...partial,
  }
}

function tx(
  partial: Pick<
    FinanceTransaction,
    "id" | "type" | "amount" | "transactionDate"
  > &
    Partial<
      Pick<
        FinanceTransaction,
        | "transferGroupId"
        | "amountBaseCurrency"
        | "status"
        | "linkedTransactionId"
      >
    >
): FinanceTransaction {
  return {
    status: "CONFIRMED",
    currency: "DOP",
    ledgerAmount: partial.amount,
    ledgerCurrency: "DOP",
    amountBaseCurrency: partial.amount,
    exchangeRate: null,
    accountId: "acc-1",
    accountName: "Cuenta",
    cardId: null,
    cardName: null,
    categoryId: null,
    merchant: partial.id,
    notes: null,
    source: "MANUAL",
    description: null,
    transferToAccountId: null,
    transferToAccountName: null,
    transferToCardId: null,
    transferToCardName: null,
    transferGroupId: null,
    ...partial,
  }
}

describe("buildTimelineMonths", () => {
  it("puts April 2 in the first clipped week and April 10 in a later week", () => {
    const months = buildTimelineMonths(
      [{ year: 2026, month: 4 }],
      [
        tx({
          id: "debit-2",
          type: "DEBIT",
          amount: "25.00",
          transactionDate: "2026-04-02T00:00:00.000Z",
        }),
        tx({
          id: "credit-10",
          type: "CREDIT",
          amount: "10.00",
          transactionDate: "2026-04-10",
        }),
      ]
    )
    const april = months[0]
    assert.ok(april)
    assert.equal(april.weeks.length >= 4, true)
    assert.equal(april.weeks[0]?.label, "mie 1 - sab 4")
    assert.deepEqual(
      april.weeks[0]?.days.map((day) => day.dateKey),
      ["2026-04-02"]
    )
    assert.deepEqual(
      april.weeks[0]?.days[0]?.items.map((item) => item.id),
      ["debit-2"]
    )
    const later = april.weeks.find((week) =>
      week.days.some((day) => day.dateKey === "2026-04-10")
    )
    assert.ok(later)
    assert.notEqual(later.id, april.weeks[0]?.id)
    assert.equal(
      later.days.some((day) => day.items.some((item) => item.id === "debit-2")),
      false
    )
  })

  it("orders the movements of a day by their hour", () => {
    const months = buildTimelineMonths(
      [{ year: 2026, month: 4 }],
      [
        tx({
          id: "tarde",
          type: "DEBIT",
          amount: "5.00",
          transactionDate: "2026-04-02T18:30:00.000Z",
        }),
        tx({
          id: "manana",
          type: "DEBIT",
          amount: "5.00",
          transactionDate: "2026-04-02T09:15:00.000Z",
        }),
      ]
    )
    const day = months[0]?.weeks[0]?.days.find(
      (item) => item.dateKey === "2026-04-02"
    )
    assert.deepEqual(
      day?.items.map((item) => item.id),
      ["manana", "tarde"]
    )
  })

  it("keeps empty weeks and ignores transfers in totals and day net", () => {
    const months = buildTimelineMonths(
      [{ year: 2026, month: 4 }],
      [
        tx({
          id: "credit",
          type: "CREDIT",
          amount: "500.00",
          transactionDate: "2026-04-02",
        }),
        tx({
          id: "debit",
          type: "DEBIT",
          amount: "100.00",
          transactionDate: "2026-04-02",
        }),
        tx({
          id: "transfer",
          type: "TRANSFER",
          amount: "50.00",
          transactionDate: "2026-04-02",
          transferGroupId: "grp-1",
        }),
      ]
    )
    const april = months[0]
    assert.ok(april)
    assert.equal(april.totals.income, 500)
    assert.equal(april.totals.expenses, 100)
    const day = april.weeks[0]?.days[0]
    assert.equal(day?.net, 400)
    assert.equal(day?.items.length, 3)
    assert.equal(
      april.weeks.every((week) => Array.isArray(week.days)),
      true
    )
    assert.equal(
      april.weeks.filter((week) => week.days.length === 0).length >= 1,
      true
    )
  })

  it("nets a day in base currency when a movement is in another currency", () => {
    const months = buildTimelineMonths(
      [{ year: 2026, month: 4 }],
      [
        tx({
          id: "dop-a",
          type: "DEBIT",
          amount: "500.00",
          transactionDate: "2026-04-02",
        }),
        tx({
          id: "dop-b",
          type: "DEBIT",
          amount: "500.00",
          transactionDate: "2026-04-02",
        }),
        tx({
          id: "usd",
          type: "DEBIT",
          amount: "1.00",
          amountBaseCurrency: "60.50",
          transactionDate: "2026-04-02",
        }),
      ]
    )
    const day = months[0]?.weeks[0]?.days[0]
    assert.equal(day?.net, -1060.5)
    assert.equal(months[0]?.totals.expenses, 1060.5)
  })

  it("renders months without transactions with weeks and no days", () => {
    const months = buildTimelineMonths([{ year: 2026, month: 4 }], [])
    assert.equal(months[0]?.weeks.length >= 4, true)
    assert.equal(
      months[0]?.weeks.every((week) => week.days.length === 0),
      true
    )
    assert.deepEqual(months[0]?.totals, { income: 0, expenses: 0 })
  })

  it("groups a reversal from another month with its original", () => {
    const months = buildTimelineMonths(
      [
        { year: 2026, month: 3 },
        { year: 2026, month: 4 },
      ],
      [
        tx({
          id: "reversal",
          type: "DEBIT",
          amount: "100.00",
          status: "REVERSED",
          linkedTransactionId: "original",
          transactionDate: "2026-04-05",
        }),
        tx({
          id: "original",
          type: "DEBIT",
          amount: "100.00",
          status: "REVERSED",
          transactionDate: "2026-03-20",
        }),
      ]
    )
    const marchDays = months[0]?.weeks.flatMap((week) => week.days) ?? []
    const aprilDays = months[1]?.weeks.flatMap((week) => week.days) ?? []
    const marchRows = marchDays.flatMap((day) => day.rows)
    assert.deepEqual(
      marchDays.map((day) => day.dateKey),
      ["2026-03-20"]
    )
    assert.deepEqual(
      marchRows.map((group) => group.original.id),
      ["original"]
    )
    assert.equal(marchRows[0]?.reversal?.id, "reversal")
    assert.deepEqual(aprilDays, [])
  })

  it("keeps the reversal pair out of the month totals", () => {
    const months = buildTimelineMonths(
      [
        { year: 2026, month: 3 },
        { year: 2026, month: 4 },
      ],
      [
        tx({
          id: "reversal",
          type: "DEBIT",
          amount: "100.00",
          status: "REVERSED",
          linkedTransactionId: "original",
          transactionDate: "2026-04-05",
        }),
        tx({
          id: "original",
          type: "DEBIT",
          amount: "100.00",
          status: "REVERSED",
          transactionDate: "2026-03-20",
        }),
      ]
    )
    assert.deepEqual(months[0]?.totals, { income: 0, expenses: 0 })
    assert.deepEqual(months[1]?.totals, { income: 0, expenses: 0 })
  })

  it("shows an orphan reversal alone with its badge data", () => {
    const months = buildTimelineMonths(
      [{ year: 2026, month: 4 }],
      [
        tx({
          id: "reversal",
          type: "DEBIT",
          amount: "100.00",
          status: "REVERSED",
          linkedTransactionId: "missing-original",
          transactionDate: "2026-04-05",
        }),
      ]
    )
    const rows = (months[0]?.weeks ?? [])
      .flatMap((week) => week.days)
      .flatMap((day) => day.rows)
    assert.equal(rows.length, 1)
    assert.equal(rows[0]?.original.id, "reversal")
    assert.equal(rows[0]?.reversal, undefined)
    assert.equal(rows[0]?.isOrphan, true)
  })

  it("keeps a partial reversal as two separate rows", () => {
    const months = buildTimelineMonths(
      [{ year: 2026, month: 4 }],
      [
        tx({
          id: "original",
          type: "DEBIT",
          amount: "100.00",
          transactionDate: "2026-04-05",
        }),
        tx({
          id: "reversal",
          type: "DEBIT",
          amount: "40.00",
          status: "REVERSED",
          linkedTransactionId: "original",
          transactionDate: "2026-04-06",
        }),
      ]
    )
    const days = months[0]?.weeks.flatMap((week) => week.days) ?? []
    const rows = days.flatMap((day) => day.rows)
    assert.deepEqual(
      rows.map((group) => group.original.id),
      ["original", "reversal"]
    )
    assert.equal(
      rows.every((group) => group.isPartial),
      true
    )
    assert.equal(
      rows.every((group) => group.reversal === undefined),
      true
    )
  })

  it("starts the month weeks on Monday when the profile asks for it", () => {
    const months = buildTimeline({
      months: [{ year: 2026, month: 4 }],
      locale: "es-DO",
      items: [
        tx({
          id: "debit-2",
          type: "DEBIT",
          amount: "25.00",
          transactionDate: "2026-04-02T00:00:00.000Z",
        }),
      ],
      weekStartsOn: 1,
    })
    assert.equal(months[0]?.weeks[0]?.label, "mie 1 - dom 5")
  })

  it("leaves out a movement whose date cannot be read", () => {
    const months = buildTimelineMonths(
      [{ year: 2026, month: 4 }],
      [
        tx({
          id: "sin-fecha",
          type: "DEBIT",
          amount: "25.00",
          transactionDate: "pendiente",
        }),
      ]
    )
    const days = months[0]?.weeks.flatMap((week) => week.days) ?? []
    assert.deepEqual(days, [])
    assert.deepEqual(months[0]?.totals, { income: 0, expenses: 0 })
  })

  it("puts a scheduled commitment in its week and day without transactions", () => {
    const months = buildTimelineMonths(
      [{ year: 2026, month: 4 }],
      [],
      new Map([
        [
          "2026-04",
          [
            commitment({
              id: "sub-1:2026-04-15",
              date: "2026-04-15",
              name: "Spotify",
            }),
          ],
        ],
      ])
    )
    const april = months[0]
    assert.ok(april)
    const week = april.weeks.find((item) => item.label === "dom 12 - sab 18")
    assert.ok(week)
    assert.deepEqual(
      week.days.map((day) => day.dateKey),
      ["2026-04-15"]
    )
    const day = week.days[0]
    assert.equal(day?.label, "Miércoles 15 Abr.")
    assert.equal(day?.net, 0)
    assert.deepEqual(day?.items, [])
    assert.deepEqual(day?.rows, [])
    assert.deepEqual(
      day?.commitments.map((item) => item.id),
      ["sub-1:2026-04-15"]
    )
    assert.deepEqual(april.totals, { income: 0, expenses: 0 })
    assert.equal(
      april.weeks
        .filter((item) => item.id !== week.id)
        .some((item) => item.days.length > 0),
      false
    )
  })

  it("keeps a commitment out of totals and rows when the day also has movements", () => {
    const months = buildTimelineMonths(
      [{ year: 2026, month: 4 }],
      [
        tx({
          id: "debit-15",
          type: "DEBIT",
          amount: "25.00",
          transactionDate: "2026-04-15",
        }),
      ],
      new Map([
        [
          "2026-04",
          [
            commitment({
              id: "loan:loan-1",
              kind: "LOAN",
              referenceId: "loan-1",
              name: "Banco",
              amount: "1200.00",
              currency: "DOP",
              date: "2026-04-15",
            }),
          ],
        ],
      ])
    )
    const day = months[0]?.weeks
      .flatMap((week) => week.days)
      .find((item) => item.dateKey === "2026-04-15")
    assert.ok(day)
    assert.deepEqual(
      day.items.map((item) => item.id),
      ["debit-15"]
    )
    assert.equal(day.rows.length, 1)
    assert.equal(day.net, -25)
    assert.deepEqual(
      day.commitments.map((item) => item.id),
      ["loan:loan-1"]
    )
    assert.deepEqual(months[0]?.totals, { income: 0, expenses: 25 })
  })

  it("ignores commitments from months outside the requested timeline", () => {
    const months = buildTimelineMonths(
      [{ year: 2026, month: 4 }],
      [],
      new Map([
        [
          "2026-05",
          [commitment({ id: "sub-1:2026-05-01", date: "2026-05-01" })],
        ],
      ])
    )
    assert.equal(
      months[0]?.weeks.every((week) => week.days.length === 0),
      true
    )
  })
})
