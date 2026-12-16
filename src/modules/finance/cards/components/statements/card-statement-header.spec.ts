import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { act, createElement } from "react"

import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { TestNextRouter } from "@/src/shared/lib/fixtures/test-next-router"

type HeaderModule =
  typeof import("@/src/modules/finance/cards/components/statements/card-statement-header")
type DrawerModule = typeof import("@/src/shared/components/ui/drawer")

let header: HeaderModule
let drawer: DrawerModule
let dom: Awaited<ReturnType<typeof installTestDom>>

const DETAIL = {
  statement: {
    id: "statement-1",
    currency: "DOP",
    cycleStart: "2026-11-01",
    cycleEnd: "2026-11-30",
    dueDate: "2026-12-15",
    closingBalance: "1000.00",
    minimumPayment: "100.00",
    minimumSource: "MANUAL" as const,
    paidAmount: "0.00",
    remaining: "1000.00",
    status: "OPEN" as const,
  },
  movements: [],
  payments: [],
}

before(async () => {
  dom = await installTestDom()
  header =
    await import("@/src/modules/finance/cards/components/statements/card-statement-header")
  drawer = await import("@/src/shared/components/ui/drawer")
})

beforeEach(async () => {
  await dom.render(null)
})

after(async () => {
  await dom?.cleanup()
})

function renderHeader(
  props: Parameters<HeaderModule["CardStatementHeader"]>[0]
): Promise<void> {
  return dom.render(
    createElement(
      TestNextRouter,
      null,
      createElement(
        drawer.Drawer,
        { open: true, onOpenChange: () => {} },
        createElement(
          drawer.DrawerContent,
          null,
          createElement(header.CardStatementHeader, props)
        )
      )
    )
  )
}

function menuTrigger(): HTMLButtonElement | null {
  return document.querySelector<HTMLButtonElement>(
    'button[aria-label="Opciones del estado de cuenta"]'
  )
}

function menuItem(label: string): HTMLElement | null {
  return (
    Array.from(
      document.querySelectorAll<HTMLElement>('[role="menuitem"]')
    ).find((item) => (item.textContent ?? "").includes(label)) ?? null
  )
}

describe("CardStatementHeader", () => {
  it("deja Registrar corte en el menú junto a la ayuda", async () => {
    const edits: number[] = []
    await renderHeader({
      detail: DETAIL,
      isEditing: false,
      locale: "es-DO",
      onStartEdit: () => edits.push(1),
    })

    assert.ok(
      document.querySelector(
        'button[aria-label="Ver los conceptos de esta hoja"]'
      ),
      "falta la ayuda del encabezado"
    )
    const trigger = menuTrigger()
    assert.ok(trigger, "falta el menú de tres puntos")
    await act(async () => {
      trigger.click()
    })
    await dom.waitForScreen(() => {
      assert.ok(menuItem("Registrar corte"), "falta Registrar corte")
    })

    const item = menuItem("Registrar corte")
    assert.ok(item)
    await act(async () => {
      item.click()
    })
    assert.deepEqual(edits, [1])
  })

  it("pinta el encabezado sin detalle ni menú", async () => {
    await renderHeader({
      detail: undefined,
      isEditing: false,
      locale: "es-DO",
      onStartEdit: () => {},
    })

    assert.equal(menuTrigger(), null)
    assert.ok(
      document.querySelector(
        'button[aria-label="Ver los conceptos de esta hoja"]'
      ),
      "falta la ayuda del encabezado"
    )
  })

  it("no muestra el menú mientras se edita el corte", async () => {
    await renderHeader({
      detail: DETAIL,
      isEditing: true,
      locale: "es-DO",
      onStartEdit: () => {},
    })

    assert.equal(menuTrigger(), null)
    assert.ok(
      document.querySelector(
        'button[aria-label="Ver los conceptos de esta hoja"]'
      ),
      "falta la ayuda del encabezado"
    )
  })
})
