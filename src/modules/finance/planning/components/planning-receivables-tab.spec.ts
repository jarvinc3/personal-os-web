import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { act, createElement } from "react"

import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { TestNextRouter } from "@/src/shared/lib/fixtures/test-next-router"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceReceivable } from "@/src/modules/finance/shared/types/entities.types"

type TabModule =
  typeof import("@/src/modules/finance/planning/components/planning-receivables-tab")
type OptionsModule = typeof import("@/src/modules/finance/receivables")

let dom: Awaited<ReturnType<typeof installTestDom>>
let tab: TabModule
let buildOptions: OptionsModule["buildReceivableDetailOptions"]

const DISPLAY: FinanceMoneyDisplay = {
  currency: "DOP",
  showCents: false,
  compactNumbers: false,
  locale: "es-DO",
}

const RECEIVABLE: FinanceReceivable = {
  id: "receivable-1",
  debtorName: "Ana",
  description: "Préstamo",
  amount: "1000.00",
  paidAmount: "400.00",
  creditBalance: "0",
  writtenOffAmount: "0",
  writtenOffAt: null,
  currency: "DOP",
  dueDate: "2026-11-20",
  status: "PARTIAL",
}

function receivableOptions() {
  return buildOptions({
    receivable: RECEIVABLE,
    cancelPending: false,
    writeOffPending: false,
    deletePending: false,
    actions: {
      onEdit: () => {},
      onCancel: () => {},
      onWriteOff: () => {},
      onDelete: () => {},
    },
  })
}

function shareMode(selectOnly: (id: string) => void) {
  return {
    active: false,
    selectedIds: [] as string[],
    start: () => {},
    selectOnly,
    toggle: () => {},
    selectMany: () => {},
    exit: () => {},
  }
}

before(async () => {
  dom = await installTestDom()
  tab =
    await import("@/src/modules/finance/planning/components/planning-receivables-tab")
  ;({ buildReceivableDetailOptions: buildOptions } =
    await import("@/src/modules/finance/receivables"))
})

beforeEach(async () => {
  await dom.render(null)
})

after(async () => {
  await dom?.cleanup()
})

describe("PlanningReceivablesTab", () => {
  it("abre el menú con las acciones del cobro y Seleccionar al final separado", async () => {
    const selected: string[] = []
    await dom.render(
      createElement(
        TestNextRouter,
        { initialPath: "/finance/planning" },
        createElement(tab.PlanningReceivablesTab, {
          receivables: [RECEIVABLE],
          pending: false,
          display: DISPLAY,
          share: shareMode((id) => selected.push(id)),
          shareDebtor: null,
          onCreate: () => {},
          receivableOptions,
        })
      )
    )

    const strip = dom.container.querySelector<HTMLElement>(
      "[data-swipe-actions]"
    )
    assert.ok(strip, "falta la tira de acciones rápidas del cobro")
    assert.deepEqual(
      Array.from(strip.querySelectorAll("button")).map((button) =>
        (button.textContent ?? "").trim()
      ),
      ["Editar cobro", "Cancelar cobro"]
    )

    const trigger = dom.container.querySelector<HTMLElement>(
      "[data-slot='context-menu-trigger']"
    )
    assert.ok(trigger, "falta el menú contextual del cobro")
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
      const items = Array.from(
        dom.container.ownerDocument.querySelectorAll<HTMLElement>(
          "[data-slot='context-menu-item']"
        )
      )
      assert.deepEqual(
        items.map((item) => (item.textContent ?? "").trim()),
        [...receivableOptions().map((option) => option.title), "Seleccionar"]
      )
      assert.ok(
        dom.container.ownerDocument.querySelector(
          "[data-slot='context-menu-separator']"
        ),
        "Seleccionar va separado de las acciones del cobro"
      )
    })

    const selectItem = Array.from(
      dom.container.ownerDocument.querySelectorAll<HTMLElement>(
        "[data-slot='context-menu-item']"
      )
    ).find((item) => (item.textContent ?? "").includes("Seleccionar"))
    assert.ok(selectItem)
    await act(async () => {
      selectItem.click()
    })
    assert.deepEqual(selected, [RECEIVABLE.id])
  })
})
