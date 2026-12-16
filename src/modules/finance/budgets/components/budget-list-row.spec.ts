import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { act, createElement } from "react"

import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { TestNextRouter } from "@/src/shared/lib/fixtures/test-next-router"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceBudget } from "@/src/modules/finance/shared/types/entities.types"

type RowModule =
  typeof import("@/src/modules/finance/budgets/components/budget-list-row")

let dom: Awaited<ReturnType<typeof installTestDom>>
let row: RowModule

const DISPLAY: FinanceMoneyDisplay = {
  currency: "DOP",
  showCents: false,
  compactNumbers: false,
  locale: "es-DO",
}

const BUDGET: FinanceBudget = {
  id: "budget-1",
  name: null,
  periodType: "MONTHLY",
  periodStart: "2026-12-01",
  periodEnd: "2026-12-31",
  amountLimit: "10000",
  amountSpent: "2500",
  carriedOver: "0",
  effectiveLimit: "10000",
  alertThresholdPct: null,
  category: { id: "cat-1", name: "Comida", icon: "🍽️", color: "#111111" },
  categories: [],
  categoryIds: ["cat-1"],
}

before(async () => {
  dom = await installTestDom()
  row = await import("@/src/modules/finance/budgets/components/budget-list-row")
})

beforeEach(async () => {
  await dom.render(null)
})

after(async () => {
  await dom?.cleanup()
})

describe("BudgetListRow", () => {
  it("desliza editar y eliminar y abre el menú con las mismas acciones", async () => {
    await dom.render(
      createElement(
        TestNextRouter,
        { initialPath: "/finance/planning" },
        createElement(row.BudgetListRow, {
          budget: BUDGET,
          display: DISPLAY,
          busy: false,
          onEdit: () => {},
          onDelete: () => {},
        })
      )
    )

    const strip = dom.container.querySelector<HTMLElement>(
      "[data-swipe-actions]"
    )
    assert.ok(strip, "falta la tira de acciones rápidas del presupuesto")
    assert.deepEqual(
      Array.from(strip.querySelectorAll("button")).map((button) =>
        (button.textContent ?? "").trim()
      ),
      ["Editar presupuesto", "Eliminar"]
    )

    const trigger = dom.container.querySelector<HTMLElement>(
      "[data-slot='context-menu-trigger']"
    )
    assert.ok(trigger, "falta el menú contextual del presupuesto")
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
      assert.deepEqual(
        Array.from(
          dom.container.ownerDocument.querySelectorAll<HTMLElement>(
            "[data-slot='context-menu-item']"
          )
        ).map((item) => (item.textContent ?? "").trim()),
        ["Editar presupuesto", "Eliminar"]
      )
    })
  })
})
