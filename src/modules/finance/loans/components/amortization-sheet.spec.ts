import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { createElement } from "react"

import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { TestNextRouter } from "@/src/shared/lib/fixtures/test-next-router"

type AmortizationSheetModule =
  typeof import("@/src/modules/finance/loans/components/amortization-sheet")

let sheet: AmortizationSheetModule
let dom: Awaited<ReturnType<typeof installTestDom>>

const DISPLAY = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "es-DO",
}

function installment(overrides: Record<string, unknown> = {}) {
  return {
    id: "inst-1",
    loanId: "loan-1",
    installmentNo: 1,
    dueDate: "2026-12-20",
    amount: "1000.00",
    principal: "900.00",
    interest: "100.00",
    insurance: "0.00",
    fees: "0.00",
    lateFee: "0.00",
    paidAmount: "0.00",
    status: "PENDING" as const,
    paidAt: null,
    ...overrides,
  }
}

before(async () => {
  dom = await installTestDom()
  sheet =
    await import("@/src/modules/finance/loans/components/amortization-sheet")
})

beforeEach(async () => {
  await dom.render(null)
})

after(async () => {
  await dom?.cleanup()
})

function renderSheet(
  props: Parameters<AmortizationSheetModule["LoanAmortizationSheet"]>[0]
): Promise<void> {
  return dom.render(
    createElement(
      TestNextRouter,
      null,
      createElement(sheet.LoanAmortizationSheet, props)
    )
  )
}

describe("LoanAmortizationSheet", () => {
  it("no lleva pie y conserva la ayuda del encabezado", async () => {
    await renderSheet({
      open: true,
      onOpenChange: () => {},
      installments: [installment()],
      currentBalance: "900.00",
      display: DISPLAY,
    })

    assert.equal(document.querySelector("[data-slot='drawer-footer']"), null)
    assert.ok(
      document.querySelector(
        'button[aria-label="Ver los conceptos de esta hoja"]'
      ),
      "falta la ayuda del encabezado"
    )
    assert.match(document.body.textContent ?? "", /Plan de amortización/)
  })

  it("pinta el vacío cuando no hay cuotas para proyectar", async () => {
    await renderSheet({
      open: true,
      onOpenChange: () => {},
      installments: [],
      currentBalance: "0.00",
      display: DISPLAY,
    })

    assert.match(document.body.textContent ?? "", /Sin cuotas para proyectar/)
  })

  it("avisa cuando una cuota no trae un capital legible", async () => {
    await renderSheet({
      open: true,
      onOpenChange: () => {},
      installments: [installment({ principal: "abc" })],
      currentBalance: "900.00",
      display: DISPLAY,
    })

    assert.match(
      document.body.textContent ?? "",
      /Una cuota no trae un capital legible/
    )
  })
})
