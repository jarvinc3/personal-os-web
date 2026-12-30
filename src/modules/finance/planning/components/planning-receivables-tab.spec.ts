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

const RECEIVABLE_OTHER_DEBTOR: FinanceReceivable = {
  ...RECEIVABLE,
  id: "receivable-2",
  debtorName: "Luis",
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

function activeShareMode({
  selectedIds = [] as string[],
  onToggle = (_id: string) => {},
}: {
  selectedIds?: string[]
  onToggle?: (id: string) => void
} = {}) {
  return {
    active: true,
    selectedIds,
    start: () => {},
    selectOnly: () => {},
    toggle: onToggle,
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

  it("en selección marca los cobros del deudor y atenúa los demás", async () => {
    const toggled: string[] = []
    await dom.render(
      createElement(
        TestNextRouter,
        { initialPath: "/finance/planning" },
        createElement(tab.PlanningReceivablesTab, {
          receivables: [RECEIVABLE, RECEIVABLE_OTHER_DEBTOR],
          pending: false,
          display: DISPLAY,
          share: activeShareMode({
            selectedIds: [RECEIVABLE.id],
            onToggle: (id) => toggled.push(id),
          }),
          shareDebtor: "Ana",
          onCreate: () => {},
          receivableOptions,
        })
      )
    )

    assert.equal(dom.container.querySelector("[data-swipe-actions]"), null)
    assert.equal(
      dom.container.querySelector("[data-slot='context-menu-trigger']"),
      null
    )

    const buttons = Array.from(dom.container.querySelectorAll("button"))
    assert.equal(buttons.length, 1, "solo el cobro del deudor acepta toque")
    assert.ok(
      buttons[0].className.includes("border-info"),
      "el cobro elegido muestra su marca de selección"
    )
    assert.equal(
      dom.container.querySelectorAll(".opacity-60").length,
      1,
      "el cobro de otro deudor queda atenuado"
    )

    await act(async () => {
      buttons[0].click()
    })
    assert.deepEqual(toggled, [RECEIVABLE.id])
  })

  it("sin deudor elegido deja marcar cualquier cobro", async () => {
    const toggled: string[] = []
    await dom.render(
      createElement(
        TestNextRouter,
        { initialPath: "/finance/planning" },
        createElement(tab.PlanningReceivablesTab, {
          receivables: [RECEIVABLE, RECEIVABLE_OTHER_DEBTOR],
          pending: false,
          display: DISPLAY,
          share: activeShareMode({ onToggle: (id) => toggled.push(id) }),
          shareDebtor: null,
          onCreate: () => {},
          receivableOptions,
        })
      )
    )

    const buttons = Array.from(dom.container.querySelectorAll("button"))
    assert.equal(buttons.length, 2)
    assert.equal(dom.container.querySelectorAll(".opacity-60").length, 0)

    await act(async () => {
      buttons[1].click()
    })
    assert.deepEqual(toggled, [RECEIVABLE_OTHER_DEBTOR.id])
  })

  it("no pinta la tira de totales encima de la lista", async () => {
    await dom.render(
      createElement(
        TestNextRouter,
        { initialPath: "/finance/planning" },
        createElement(tab.PlanningReceivablesTab, {
          receivables: [RECEIVABLE],
          pending: false,
          display: DISPLAY,
          share: shareMode(() => {}),
          shareDebtor: null,
          onCreate: () => {},
          receivableOptions,
        })
      )
    )

    assert.equal(
      Array.from(dom.container.querySelectorAll("span")).some(
        (node) => (node.textContent ?? "").trim() === "Pendiente"
      ),
      false,
      "la tira de totales ya no debe aparecer sobre la lista"
    )
  })

  it("sin cobros muestra el estado vacío y deja crear uno", async () => {
    let created = 0
    await dom.render(
      createElement(
        TestNextRouter,
        { initialPath: "/finance/planning" },
        createElement(tab.PlanningReceivablesTab, {
          receivables: [],
          pending: false,
          display: DISPLAY,
          share: shareMode(() => {}),
          shareDebtor: null,
          onCreate: () => {
            created += 1
          },
          receivableOptions,
        })
      )
    )

    assert.equal(dom.container.querySelector("[data-swipe-actions]"), null)
    const create = Array.from(dom.container.querySelectorAll("button")).find(
      (button) => (button.textContent ?? "").includes("Crear cobro")
    )
    assert.ok(create, "falta el botón para crear un cobro")
    await act(async () => {
      create.click()
    })
    assert.equal(created, 1)
  })
})
