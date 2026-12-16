import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { act, createElement } from "react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"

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

function bodyButton(label: string): HTMLButtonElement | null {
  return (
    Array.from(document.querySelectorAll<HTMLButtonElement>("button")).find(
      (item) =>
        (item.textContent ?? "").includes(label) && !footer().contains(item)
    ) ?? null
  )
}

function menuItem(label: string): HTMLElement | null {
  return (
    Array.from(
      document.querySelectorAll<HTMLElement>('[role="menuitem"]')
    ).find((item) => (item.textContent ?? "").includes(label)) ?? null
  )
}

async function openMenu(): Promise<void> {
  const trigger = document.querySelector<HTMLButtonElement>(
    `button[aria-label="Opciones de los filtros"]`
  )
  assert.ok(trigger, "falta el menú de tres puntos")
  await act(async () => {
    trigger.click()
  })
}

describe("InstrumentMovementsFilterSheet", () => {
  it("deja Cancelar y Aplicar en el pie y ningún botón de acción en el cuerpo", async () => {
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

    assert.ok(footerButton("Cancelar"))
    assert.ok(footerButton("Aplicar"))
    assert.equal(bodyButton("Aplicar"), null)
    assert.equal(bodyButton("Limpiar"), null)
  })

  it("limpia los filtros desde el menú de tres puntos", async () => {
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

    await openMenu()
    await dom.waitForScreen(() => {
      assert.ok(menuItem("Limpiar"), "falta Limpiar en el menú")
    })

    const clear = menuItem("Limpiar")
    assert.ok(clear)
    await act(async () => {
      clear.click()
    })

    assert.deepEqual(changes, ["flow:ALL", "from:", "to:"])
  })

  it("cierra con Cancelar y con Aplicar", async () => {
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

    await act(async () => {
      footerButton("Cancelar").click()
    })
    await act(async () => {
      footerButton("Aplicar").click()
    })

    assert.deepEqual(closed, [false, false])
  })
})
