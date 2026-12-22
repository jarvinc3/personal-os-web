import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, createElement } from "react"

import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

type FilterSheetModule =
  typeof import("@/src/modules/finance/transactions/components/transactions-list/instrument-movements-filter-sheet")

type FilterSheetProps = Parameters<
  FilterSheetModule["InstrumentMovementsFilterSheet"]
>[0]

let sheet: FilterSheetModule
let dom: Awaited<ReturnType<typeof installTestDom>>

before(async () => {
  dom = await installTestDom()
  sheet =
    await import("@/src/modules/finance/transactions/components/transactions-list/instrument-movements-filter-sheet")
})

beforeEach(async () => {
  await dom.render(null)
})

after(async () => {
  await dom?.cleanup()
})

function renderSheet(props: FilterSheetProps): Promise<void> {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return dom.render(
    createElement(
      QueryClientProvider,
      { client: queryClient },
      createElement(sheet.InstrumentMovementsFilterSheet, props)
    )
  )
}

function footer(): HTMLElement {
  const found = document.querySelector<HTMLElement>(
    "[data-slot='drawer-footer']"
  )
  assert.ok(found, "falta el pie de la hoja")
  return found
}

function footerButton(label: string): HTMLButtonElement {
  const button = Array.from(footer().querySelectorAll("button")).find((item) =>
    (item.textContent ?? "").includes(label)
  )
  assert.ok(button, `falta el botón ${label} en el pie`)
  return button
}

function menuTrigger(): HTMLButtonElement | null {
  return document.querySelector<HTMLButtonElement>(
    'button[aria-label="Opciones de los filtros"]'
  )
}

function closeButton(): HTMLButtonElement | null {
  return document.querySelector<HTMLButtonElement>(
    'button[aria-label="Cerrar"]'
  )
}

describe("InstrumentMovementsFilterSheet", () => {
  it("deja Limpiar filtros y Aplicar en el pie, con la X para cerrar y sin menú", async () => {
    await renderSheet({
      open: true,
      onOpenChange: () => {},
      flow: "CREDIT",
      onFlowChange: () => {},
      dateFrom: "2026-01-01",
      onDateFromChange: () => {},
      dateTo: "2026-02-01",
      onDateToChange: () => {},
    })

    assert.ok(footerButton("Limpiar filtros"))
    assert.ok(footerButton("Aplicar"))
    assert.equal(
      Array.from(footer().querySelectorAll("button")).some((button) =>
        (button.textContent ?? "").includes("Cancelar")
      ),
      false
    )
    assert.ok(closeButton(), "falta la X del encabezado")
    assert.equal(menuTrigger(), null)
    assert.doesNotMatch(
      document.body.textContent ?? "",
      /Tipo de movimiento y rango de fechas/
    )
  })

  it("limpia los filtros desde el pie", async () => {
    const changes: string[] = []
    await renderSheet({
      open: true,
      onOpenChange: () => {},
      flow: "CREDIT",
      onFlowChange: (flow: string) => changes.push(`flow:${flow}`),
      dateFrom: "2026-01-01",
      onDateFromChange: (value: string) => changes.push(`from:${value}`),
      dateTo: "2026-02-01",
      onDateToChange: (value: string) => changes.push(`to:${value}`),
    })

    await act(async () => {
      footerButton("Limpiar filtros").click()
    })

    assert.deepEqual(changes, ["flow:ALL", "from:", "to:"])
  })

  it("cierra con la X y con Aplicar", async () => {
    const closed: boolean[] = []
    await renderSheet({
      open: true,
      onOpenChange: (next: boolean) => closed.push(next),
      flow: "ALL",
      onFlowChange: () => {},
      dateFrom: "",
      onDateFromChange: () => {},
      dateTo: "",
      onDateToChange: () => {},
    })

    const close = closeButton()
    assert.ok(close)
    await act(async () => {
      close.click()
    })
    await act(async () => {
      footerButton("Aplicar").click()
    })

    assert.deepEqual(closed, [false, false])
  })
})
