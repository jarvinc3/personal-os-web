import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { act, createElement } from "react"

import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { TestNextRouter } from "@/src/shared/lib/fixtures/test-next-router"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceLoan } from "@/src/modules/finance/shared/types/entities.types"

type TabModule =
  typeof import("@/src/modules/finance/planning/components/planning-loans-tab")
type OptionsModule = typeof import("@/src/modules/finance/loans")

let dom: Awaited<ReturnType<typeof installTestDom>>
let tab: TabModule
let buildOptions: OptionsModule["buildLoanDetailOptions"]

const DISPLAY: FinanceMoneyDisplay = {
  currency: "DOP",
  showCents: false,
  compactNumbers: false,
  locale: "es-DO",
}

const LOAN: FinanceLoan = {
  id: "loan-1",
  institutionId: null,
  accountId: null,
  disbursementAccountId: null,
  name: "Carro",
  lenderName: "Banco",
  originalAmount: "1000.00",
  currentBalance: "500.00",
  currency: "DOP",
  installmentAmount: "100.00",
  installmentFreq: "MONTHLY",
  totalInstallments: 10,
  paidInstallments: 5,
  nextDueDate: "2026-11-05T12:00:00.000Z",
  interestRate: "0.24",
  rateType: "FIXED",
  insuranceAmount: null,
  prepaymentPenaltyPct: null,
  notes: null,
  isActive: true,
}

function loanOptions() {
  return buildOptions({
    busy: false,
    isActive: true,
    actions: {
      onPrepay: () => {},
      onEdit: () => {},
      onArchive: () => {},
      onDelete: () => {},
    },
  })
}

before(async () => {
  dom = await installTestDom()
  tab =
    await import("@/src/modules/finance/planning/components/planning-loans-tab")
  ;({ buildLoanDetailOptions: buildOptions } =
    await import("@/src/modules/finance/loans"))
})

beforeEach(async () => {
  await dom.render(null)
})

after(async () => {
  await dom?.cleanup()
})

describe("PlanningLoansTab", () => {
  it("desliza el préstamo con abonar y archivar, y el menú abre con abonar primero", async () => {
    await dom.render(
      createElement(
        TestNextRouter,
        { initialPath: "/finance/planning" },
        createElement(tab.PlanningLoansTab, {
          loans: [LOAN],
          institutions: [],
          pending: false,
          creating: false,
          display: DISPLAY,
          onCreate: () => {},
          loanOptions,
        })
      )
    )

    const strip = dom.container.querySelector<HTMLElement>(
      "[data-swipe-actions]"
    )
    assert.ok(strip, "falta la tira de acciones rápidas del préstamo")
    assert.deepEqual(
      Array.from(strip.querySelectorAll("button")).map((button) =>
        (button.textContent ?? "").trim()
      ),
      ["Abonar a capital", "Archivar"]
    )

    const trigger = dom.container.querySelector<HTMLElement>(
      "[data-slot='context-menu-trigger']"
    )
    assert.ok(trigger, "falta el menú contextual del préstamo")
    await act(async () => {
      trigger.dispatchEvent(
        new window.MouseEvent("contextmenu", {
          bubbles: true,
          cancelable: true,
          clientX: 12,
          clientY: 12,
        })
      )
    })
    await dom.waitForScreen(() => {
      const labels = Array.from(
        dom.container.ownerDocument.querySelectorAll<HTMLElement>(
          "[data-slot='context-menu-item']"
        )
      ).map((item) => (item.textContent ?? "").trim())
      assert.equal(labels[0], "Abonar a capital")
      assert.deepEqual(
        labels,
        loanOptions().map((option) => option.title)
      )
    })
  })
})
