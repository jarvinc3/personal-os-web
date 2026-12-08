import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { buildInstitutionDetailView } from "./institution-detail-view.ts"
import type {
  FinanceAccount,
  FinanceBalanceDrift,
  FinanceBalanceSheet,
  FinanceCard,
  FinanceInstitution,
  FinanceLoan,
  FinanceReconciliationStatusItem,
} from "@/src/modules/finance/shared/types/entities.types"

const display = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "es-DO",
}

const institution: FinanceInstitution = {
  id: "institution-bhd",
  name: "BHD",
  type: "bank",
  color: "#0F9D58",
  logoUrl: null,
  country: "DO",
  isActive: true,
}

const cashInstitution: FinanceInstitution = {
  id: "institution-cash",
  name: "Efectivo",
  type: "cash",
  color: null,
  logoUrl: null,
  country: null,
  isActive: true,
  isSystem: true,
}

const account: FinanceAccount = {
  id: "account-1",
  institutionId: "institution-bhd",
  institutionName: "BHD",
  name: "Ahorros",
  type: "SAVINGS",
  currency: "DOP",
  accountNumberLast4: "5678",
  balance: "100",
  earmarkedAmount: "0",
  freeBalance: "100",
  color: null,
  isActive: true,
  createdAt: "",
  updatedAt: "",
}

const card: FinanceCard = {
  id: "card-1",
  institutionId: "institution-bhd",
  institutionName: "BHD",
  accountId: null,
  accountName: null,
  name: "Visa",
  type: "CREDIT",
  network: "VISA",
  lastFour: "1234",
  statementClosingDay: null,
  paymentDueDay: null,
  nextStatementDate: null,
  nextPaymentDueDate: null,
  color: null,
  isActive: true,
  balances: [],
}

const loan: FinanceLoan = {
  id: "loan-1",
  institutionId: "institution-bhd",
  accountId: null,
  disbursementAccountId: null,
  name: null,
  lenderName: "BHD",
  originalAmount: "1000",
  currentBalance: "500",
  currency: "DOP",
  installmentAmount: "50",
  installmentFreq: "MONTHLY",
  totalInstallments: 20,
  paidInstallments: 10,
  nextDueDate: "2026-12-20",
  interestRate: null,
  rateType: "FIXED",
  insuranceAmount: null,
  prepaymentPenaltyPct: null,
  notes: null,
  isActive: true,
}

function driftOf(
  overrides: Partial<FinanceBalanceDrift> = {}
): FinanceBalanceDrift {
  return {
    id: "drift-1",
    accountId: null,
    cardId: null,
    currency: "DOP",
    name: null,
    storedBalance: "0",
    expectedBalance: "0",
    difference: "0",
    detectedAt: "2026-12-01T00:00:00.000Z",
    resolvedAt: null,
    ...overrides,
  }
}

function reconciliationOf(
  overrides: Partial<FinanceReconciliationStatusItem> = {}
): FinanceReconciliationStatusItem {
  return {
    key: "account-1",
    kind: "account",
    accountId: "account-1",
    cardId: null,
    currency: "DOP",
    name: "Ahorros",
    institutionName: "BHD",
    balance: "100",
    reconciled: true,
    lastReconciledAt: null,
    ...overrides,
  }
}

const balanceSheet: FinanceBalanceSheet = {
  asOf: "2026-12-01",
  rateDate: "2026-12-01",
  baseCurrency: "USD",
  global: {
    status: "COMPLETE",
    assets: { accounts: "100", cash: "0", receivables: "0" },
    liabilities: { creditCards: "0", loans: "0" },
    totalAssets: "100",
    totalLiabilities: "0",
    netWorth: "100",
    byCurrency: [],
    issues: [],
  },
  institutions: [
    {
      institutionId: "institution-bhd",
      status: "COMPLETE",
      assets: { accounts: "100", cash: "0", receivables: "0" },
      liabilities: { creditCards: "0", loans: "0" },
      totalAssets: "100",
      totalLiabilities: "0",
      netWorth: "100",
      byCurrency: [],
      issues: [],
    },
  ],
  cash: {
    totalBase: "0",
    baseCurrency: "USD",
    rateDate: "2026-12-01",
    status: "COMPLETE",
    byCurrency: [],
  },
}

describe("buildInstitutionDetailView", () => {
  it("arma el detalle con los productos y el color de la institución", () => {
    const view = buildInstitutionDetailView({
      institutionId: institution.id,
      institutions: [institution],
      accounts: [account],
      cards: [card],
      loans: [loan],
      balanceSheet: undefined,
      integrity: undefined,
      reconciliationStatus: undefined,
      display,
    })

    assert.equal(view.institution?.id, "institution-bhd")
    assert.equal(view.accent, "#0F9D58")
    assert.equal(view.isCash, false)
    assert.deepEqual(view.counts, { accounts: 1, cards: 1, loans: 1 })
    assert.deepEqual(
      view.products.accounts.map((item) => item.id),
      ["account-1"]
    )
    assert.deepEqual(
      view.products.cards.map((item) => item.id),
      ["card-1"]
    )
    assert.deepEqual(
      view.products.loans.map((item) => item.id),
      ["loan-1"]
    )
    assert.equal(view.incompleteCard, null)
    assert.equal(view.moneyDisplay.currency, "DOP")
  })

  it("cae al color por defecto y al balance incompleto sin institución", () => {
    const view = buildInstitutionDetailView({
      institutionId: "institution-missing",
      institutions: [institution],
      accounts: [],
      cards: [],
      loans: [],
      balanceSheet: undefined,
      integrity: undefined,
      reconciliationStatus: undefined,
      display,
    })

    assert.equal(view.institution, null)
    assert.equal(view.accent, "#1B4332")
    assert.equal(view.isCash, false)
    assert.equal(view.balanceText, "Balance incompleto")
    assert.deepEqual(view.balanceLines, [])
    assert.deepEqual(view.counts, { accounts: 0, cards: 0, loans: 0 })
    assert.deepEqual(view.products.accounts, [])
  })

  it("tolera que las listas todavía no hayan llegado", () => {
    const view = buildInstitutionDetailView({
      institutionId: institution.id,
      institutions: undefined,
      accounts: undefined,
      cards: undefined,
      loans: undefined,
      balanceSheet: undefined,
      integrity: undefined,
      reconciliationStatus: undefined,
      display,
    })

    assert.equal(view.institution, null)
    assert.equal(view.balanceText, "Balance incompleto")
    assert.deepEqual(view.products.accounts, [])
    assert.deepEqual(view.drifts, [])
    assert.deepEqual(view.reconciliations, [])
  })

  it("trata el efectivo con sus préstamos sin institución", () => {
    const cashLoan: FinanceLoan = { ...loan, institutionId: null }

    const view = buildInstitutionDetailView({
      institutionId: cashInstitution.id,
      institutions: [cashInstitution],
      accounts: [],
      cards: [],
      loans: [cashLoan],
      balanceSheet: undefined,
      integrity: undefined,
      reconciliationStatus: undefined,
      display,
    })

    assert.equal(view.isCash, true)
    assert.deepEqual(
      view.cashLoans.map((item) => item.id),
      ["loan-1"]
    )
    assert.equal(view.counts.loans, 0)
    assert.equal(view.heroCounts.loans, 1)
  })

  it("filtra descuadres y conciliaciones por producto de la institución", () => {
    const view = buildInstitutionDetailView({
      institutionId: institution.id,
      institutions: [institution],
      accounts: [account],
      cards: [card],
      loans: [loan],
      balanceSheet: undefined,
      integrity: {
        drifts: [
          driftOf({ id: "drift-account", accountId: "account-1" }),
          driftOf({ id: "drift-card", cardId: "card-1" }),
          driftOf({ id: "drift-other", accountId: "account-9" }),
          driftOf({ id: "drift-empty" }),
        ],
      },
      reconciliationStatus: {
        month: "2026-12",
        reconciledCount: 1,
        pendingCount: 0,
        items: [
          reconciliationOf({ key: "item-account", accountId: "account-1" }),
          reconciliationOf({
            key: "item-card",
            kind: "card",
            accountId: null,
            cardId: "card-1",
          }),
          reconciliationOf({ key: "item-other", accountId: "account-9" }),
          reconciliationOf({
            key: "item-empty",
            accountId: null,
            cardId: null,
          }),
        ],
      },
      display,
    })

    assert.deepEqual(
      view.drifts.map((item) => item.id),
      ["drift-account", "drift-card"]
    )
    assert.deepEqual(
      view.reconciliations.map((item) => item.key),
      ["item-account", "item-card"]
    )
  })

  it("usa la moneda y la posición de la hoja de balance cuando llegan", () => {
    const view = buildInstitutionDetailView({
      institutionId: institution.id,
      institutions: [institution],
      accounts: [],
      cards: [],
      loans: [],
      balanceSheet,
      integrity: undefined,
      reconciliationStatus: undefined,
      display,
    })

    assert.equal(view.moneyDisplay.currency, "USD")
    assert.equal(view.balanceText, "USD $100.00")
  })

  it("marca la tarjeta a la que le falta el límite de crédito", () => {
    const view = buildInstitutionDetailView({
      institutionId: institution.id,
      institutions: [institution],
      accounts: [],
      cards: [card],
      loans: [],
      balanceSheet: {
        ...balanceSheet,
        institutions: [
          {
            ...balanceSheet.institutions[0]!,
            issues: [
              {
                code: "MISSING_CREDIT_LIMIT",
                cardId: "card-1",
                currency: "DOP",
              },
            ],
          },
        ],
      },
      integrity: undefined,
      reconciliationStatus: undefined,
      display,
    })

    assert.equal(view.incompleteCard?.id, "card-1")
    assert.deepEqual(view.balanceLines, [])
  })

  it("no marca ninguna tarjeta cuando la que falta no está cargada", () => {
    const view = buildInstitutionDetailView({
      institutionId: institution.id,
      institutions: [institution],
      accounts: [],
      cards: [],
      loans: [],
      balanceSheet: {
        ...balanceSheet,
        institutions: [
          {
            ...balanceSheet.institutions[0]!,
            issues: [
              {
                code: "MISSING_CREDIT_LIMIT",
                cardId: "card-9",
                currency: "DOP",
              },
            ],
          },
        ],
      },
      integrity: undefined,
      reconciliationStatus: undefined,
      display,
    })

    assert.equal(view.incompleteCard, null)
  })
})
