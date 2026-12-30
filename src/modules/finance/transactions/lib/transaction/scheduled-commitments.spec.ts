import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import type {
  FinanceLoan,
  FinanceSubscriptionUpcomingCharge,
} from "@/src/modules/finance/shared/types/entities.types"
import { ScheduledCommitments } from "@/src/modules/finance/transactions/components/transactions-list/scheduled-commitments"

import {
  commitmentsInMonths,
  groupCommitmentsByMonth,
  loanCommitments,
  resolveScheduledMonthsQuery,
  scheduledCommitmentDescription,
  scheduledCommitmentsForMonths,
  scheduledMonths,
  scheduledMonthsWindow,
  subscriptionCommitments,
} from "./scheduled-commitments.ts"

function loan(overrides: Partial<FinanceLoan> = {}): FinanceLoan {
  return {
    id: "loan-1",
    institutionId: null,
    accountId: "acc-1",
    lenderName: "Banco",
    originalAmount: "12000",
    currentBalance: "8000",
    currency: "DOP",
    installmentAmount: "1200",
    installmentFreq: "MONTHLY",
    totalInstallments: 12,
    paidInstallments: 4,
    nextDueDate: "2026-11-20",
    interestRate: null,
    rateType: "FIXED",
    insuranceAmount: null,
    prepaymentPenaltyPct: null,
    notes: null,
    isActive: true,
    ...overrides,
  }
}

function charge(
  overrides: Partial<FinanceSubscriptionUpcomingCharge> = {}
): FinanceSubscriptionUpcomingCharge {
  return {
    id: "sub-1:2026-11-05",
    subscriptionId: "sub-1",
    name: "Spotify",
    logoUrl: null,
    amount: "5.99",
    currency: "USD",
    date: "2026-11-05",
    daysUntil: 15,
    paymentMethod: {
      type: "CARD",
      id: "card-1",
      name: "Visa",
      institution: "Banco",
      last4: "4321",
      logoUrl: null,
    },
    ...overrides,
  }
}

describe("loanCommitments", () => {
  it("uses the next due date as a scheduled instalment", () => {
    const commitments = loanCommitments({
      loans: [loan()],
      fromDate: "2026-10-21",
    })

    assert.deepEqual(commitments, [
      {
        id: "loan:loan-1",
        kind: "LOAN",
        referenceId: "loan-1",
        name: "Banco",
        amount: "1200",
        currency: "DOP",
        date: "2026-11-20",
        hasPaymentMethod: true,
      },
    ])
  })

  it("skips inactive loans and due dates before the requested day", () => {
    const commitments = loanCommitments({
      loans: [
        loan({ id: "inactive", isActive: false }),
        loan({
          id: "paid",
          paidInstallments: 12,
          totalInstallments: 12,
        }),
        loan({ id: "past", nextDueDate: "2026-10-20" }),
      ],
      fromDate: "2026-10-21",
    })

    assert.deepEqual(commitments, [])
  })

  it("marks a loan without a payment account", () => {
    const [commitment] = loanCommitments({
      loans: [loan({ accountId: null })],
      fromDate: "2026-10-21",
    })

    assert.equal(commitment?.hasPaymentMethod, false)
  })
})

describe("subscriptionCommitments", () => {
  it("maps each upcoming charge and keeps the missing payment method visible", () => {
    const commitments = subscriptionCommitments([
      charge(),
      charge({
        id: "sub-2:2026-12-01",
        subscriptionId: "sub-2",
        name: "iCloud",
        date: "2026-12-01",
        paymentMethod: null,
      }),
    ])

    assert.equal(commitments[0]?.hasPaymentMethod, true)
    assert.equal(commitments[1]?.hasPaymentMethod, false)
    assert.equal(commitments[1]?.referenceId, "sub-2")
  })
})

describe("scheduledMonths", () => {
  it("en diciembre de 2026 permite diciembre y enero de 2027", () => {
    assert.deepEqual(scheduledMonths("2026-12"), ["2026-12", "2027-01"])
  })
})

describe("scheduledMonthsWindow", () => {
  it("cubre desde hoy hasta el fin del mes siguiente", () => {
    const window = scheduledMonthsWindow({
      currentMonthKey: "2026-12",
      today: "2026-12-15",
      visibleFrom: "2026-12-01",
    })

    assert.deepEqual(window, {
      months: ["2026-12", "2027-01"],
      dateFrom: "2026-12-15",
      dateTo: "2027-01-31",
    })
  })

  it("empieza en el rango visible si arranca después de hoy", () => {
    const window = scheduledMonthsWindow({
      currentMonthKey: "2026-12",
      today: "2026-12-15",
      visibleFrom: "2027-01-01",
    })

    assert.equal(window.dateFrom, "2027-01-01")
    assert.equal(window.dateTo, "2027-01-31")
  })
})

describe("resolveScheduledMonthsQuery", () => {
  it("habilita la consulta si el rango visible incluye solo el mes siguiente", () => {
    const query = resolveScheduledMonthsQuery({
      currentMonthKey: "2026-12",
      today: "2026-12-15",
      range: {
        from: new Date(2027, 0, 1),
        to: new Date(2027, 0, 1),
      },
    })

    assert.equal(query.hasVisibleMonth, true)
    assert.equal(query.dateFrom, "2027-01-01")
    assert.equal(query.dateTo, "2027-01-31")
  })

  it("habilita la consulta si el rango visible incluye solo el mes actual", () => {
    const query = resolveScheduledMonthsQuery({
      currentMonthKey: "2026-12",
      today: "2026-12-15",
      range: {
        from: new Date(2026, 11, 1),
        to: new Date(2026, 11, 1),
      },
    })

    assert.equal(query.hasVisibleMonth, true)
    assert.equal(query.dateFrom, "2026-12-15")
    assert.equal(query.dateTo, "2027-01-31")
  })

  it("no habilita la consulta en un mes futuro lejano", () => {
    const query = resolveScheduledMonthsQuery({
      currentMonthKey: "2026-12",
      today: "2026-12-15",
      range: {
        from: new Date(2027, 2, 1),
        to: new Date(2027, 2, 1),
      },
    })

    assert.equal(query.hasVisibleMonth, false)
  })
})

describe("commitmentsInMonths", () => {
  it("solo deja los meses permitidos", () => {
    const commitments = [
      ...loanCommitments({
        loans: [
          loan({ id: "dec", nextDueDate: "2026-12-20" }),
          loan({ id: "jan", nextDueDate: "2027-01-15" }),
          loan({ id: "feb", nextDueDate: "2027-02-15" }),
        ],
        fromDate: "2026-12-15",
      }),
      ...subscriptionCommitments([
        charge({ id: "sub-dec", date: "2026-12-25" }),
        charge({ id: "sub-jan", date: "2027-01-05" }),
        charge({ id: "sub-feb", date: "2027-02-05" }),
      ]),
    ]

    assert.deepEqual(
      commitmentsInMonths(commitments, scheduledMonths("2026-12")).map(
        (item) => item.id
      ),
      ["loan:dec", "loan:jan", "sub-dec", "sub-jan"]
    )
  })
})

describe("scheduledCommitmentsForMonths", () => {
  it("en diciembre muestra diciembre y enero, y oculta febrero y posteriores", () => {
    const commitments = scheduledCommitmentsForMonths({
      loans: [
        loan({ id: "dec-past", nextDueDate: "2026-12-10" }),
        loan({ id: "dec", nextDueDate: "2026-12-20" }),
        loan({ id: "jan", nextDueDate: "2027-01-15" }),
        loan({ id: "feb", nextDueDate: "2027-02-15" }),
        loan({ id: "mar", nextDueDate: "2027-03-15" }),
      ],
      charges: [
        charge({ id: "sub-dec-past", date: "2026-12-10" }),
        charge({ id: "sub-dec", date: "2026-12-25" }),
        charge({ id: "sub-jan", date: "2027-01-05" }),
        charge({ id: "sub-feb", date: "2027-02-05" }),
      ],
      currentMonthKey: "2026-12",
      today: "2026-12-15",
    })

    assert.deepEqual(
      commitments.map((item) => item.id),
      ["loan:dec", "loan:jan", "sub-dec", "sub-jan"]
    )
  })
})

describe("groupCommitmentsByMonth", () => {
  it("groups by month and orders each month by date", () => {
    const [first, second] = subscriptionCommitments([
      charge({ id: "later", date: "2026-11-20", name: "Later" }),
      charge({ id: "earlier", date: "2026-11-05", name: "Earlier" }),
    ])
    const grouped = groupCommitmentsByMonth([
      second!,
      first!,
      ...loanCommitments({ loans: [loan()], fromDate: "2026-10-21" }),
    ])

    assert.deepEqual(
      grouped.get("2026-11")?.map((item) => item.name),
      ["Earlier", "Banco", "Later"]
    )
  })
})

describe("scheduledCommitmentDescription", () => {
  it("no repite el dia y conserva el tipo y el aviso de metodo de pago", () => {
    assert.equal(
      scheduledCommitmentDescription({
        kind: "SUBSCRIPTION",
        hasPaymentMethod: true,
      }),
      "Suscripción"
    )
    assert.equal(
      scheduledCommitmentDescription({
        kind: "LOAN",
        hasPaymentMethod: false,
      }),
      "Cuota de préstamo · Sin método de pago"
    )
  })

  it("pinta la card con monto y estado pero sin repetir el dia", () => {
    const [commitment] = subscriptionCommitments([
      charge({ date: "2026-11-05" }),
    ])
    assert.ok(commitment)
    const html = renderToStaticMarkup(
      createElement(ScheduledCommitments, {
        commitments: [commitment],
        display: {
          currency: "DOP",
          showCents: true,
          compactNumbers: false,
          locale: "es-DO",
        },
      })
    )

    assert.match(html, /Spotify/)
    assert.match(html, /Suscripción/)
    assert.match(html, /5\.99/)
    assert.match(html, /aria-label="Programado"/)
    assert.doesNotMatch(html, /data-slot="badge"/)
    assert.doesNotMatch(html, /2026|5 nov/i)
  })
})
