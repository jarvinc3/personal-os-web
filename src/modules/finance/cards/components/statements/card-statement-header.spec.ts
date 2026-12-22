import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { createElement } from "react"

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

describe("CardStatementHeader", () => {
  it("deja solo la ayuda en el encabezado y no el menú de tres puntos", async () => {
    await renderHeader({ detail: DETAIL, locale: "es-DO" })

    assert.ok(
      document.querySelector(
        'button[aria-label="Ver los conceptos de esta hoja"]'
      ),
      "falta la ayuda del encabezado"
    )
    assert.equal(menuTrigger(), null)
    assert.match(document.body.textContent ?? "", /Corte/)
  })

  it("pinta el encabezado sin detalle y sin menú", async () => {
    await renderHeader({ detail: undefined, locale: "es-DO" })

    assert.equal(menuTrigger(), null)
    assert.ok(
      document.querySelector(
        'button[aria-label="Ver los conceptos de esta hoja"]'
      ),
      "falta la ayuda del encabezado"
    )
  })
})
