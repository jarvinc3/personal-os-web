import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { buildLoanBody } from "./loan-payloads.ts"

const loan = {
  lenderName: "Banco",
  originalAmount: "1000",
  currentBalance: "1000",
  installmentAmount: "100",
  installmentFreq: "MONTHLY",
  totalInstallments: "10",
  nextDueDate: "2026-05-01",
}

describe("buildLoanBody", () => {
  it("builds the smallest loan", () => {
    assert.deepEqual(buildLoanBody(loan), {
      ok: true,
      body: {
        lenderName: "Banco",
        originalAmount: 1000,
        currentBalance: 1000,
        installmentAmount: 100,
        installmentFreq: "MONTHLY",
        totalInstallments: 10,
        nextDueDate: "2026-05-01",
      },
    })
  })

  it("requires the lender", () => {
    assert.deepEqual(buildLoanBody({ ...loan, lenderName: "  " }), {
      ok: false,
      error: "Prestamista obligatorio",
    })
  })

  it("stops at the first money field that cannot be read", () => {
    assert.deepEqual(buildLoanBody({ ...loan, currentBalance: "mucho" }), {
      ok: false,
      error: "Saldo inválido",
    })
  })

  it("stops at an invalid schedule", () => {
    assert.deepEqual(buildLoanBody({ ...loan, installmentFreq: "DAILY" }), {
      ok: false,
      error: "Frecuencia inválida",
    })
  })

  it("stops at an invalid rate", () => {
    assert.deepEqual(buildLoanBody({ ...loan, interestRatePercent: "120" }), {
      ok: false,
      error: "La tasa anual va de 0 a 100%",
    })
  })

  it("stops at an extra field that cannot be read", () => {
    assert.deepEqual(buildLoanBody({ ...loan, insuranceAmount: "mucho" }), {
      ok: false,
      error: "Seguro inválido",
    })
  })
})
