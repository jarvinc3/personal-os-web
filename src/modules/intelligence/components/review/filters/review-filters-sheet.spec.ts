import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, createElement } from "react"

import {
  REVIEW_QUEUE_FILTER_DEFAULTS,
  type ReviewQueueFilters,
} from "@/src/modules/intelligence/lib/review/review-queue-filters"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { TestNextRouter } from "@/src/shared/lib/fixtures/test-next-router"

type ReviewFiltersSheetModule =
  typeof import("@/src/modules/intelligence/components/review/filters/review-filters-sheet")

let sheet: ReviewFiltersSheetModule
let dom: Awaited<ReturnType<typeof installTestDom>>

before(async () => {
  dom = await installTestDom()
  sheet =
    await import("@/src/modules/intelligence/components/review/filters/review-filters-sheet")
})

beforeEach(async () => {
  await dom.render(null)
})

after(async () => {
  await dom?.cleanup()
})

function renderSheet(
  options: {
    filters?: ReviewQueueFilters
    onApply?: (patch: Partial<ReviewQueueFilters>) => void
    onOpenChange?: (open: boolean) => void
  } = {}
): Promise<void> {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return dom.render(
    createElement(
      TestNextRouter,
      null,
      createElement(
        QueryClientProvider,
        { client: queryClient },
        createElement(sheet.ReviewFiltersSheet, {
          open: true,
          onOpenChange: options.onOpenChange ?? (() => {}),
          filters: options.filters ?? REVIEW_QUEUE_FILTER_DEFAULTS,
          onApply: options.onApply ?? (() => {}),
        })
      )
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

function writeIntoInput(input: HTMLInputElement, value: string): void {
  const setter = Object.getOwnPropertyDescriptor(
    window.HTMLInputElement.prototype,
    "value"
  )?.set
  assert.ok(setter, "falta el setter de valor del input")
  setter.call(input, value)
  input.dispatchEvent(new window.Event("input", { bubbles: true }))
}

describe("ReviewFiltersSheet", () => {
  it("deja Limpiar filtros y Aplicar en el pie, con la X y sin menú de tres puntos", async () => {
    await renderSheet()

    assert.ok(footerButton("Limpiar filtros"))
    assert.ok(footerButton("Aplicar"))
    assert.equal(
      Array.from(footer().querySelectorAll("button")).some((button) =>
        (button.textContent ?? "").includes("Cancelar")
      ),
      false
    )
    assert.ok(
      document.querySelector('button[aria-label="Cerrar"]'),
      "falta la X del encabezado"
    )
    assert.equal(
      document.querySelector('button[aria-label="Opciones de filtros"]'),
      null
    )
    assert.doesNotMatch(
      document.body.textContent ?? "",
      /Acota los correos de esta pestaña\./
    )
  })

  it("limpia el borrador desde el pie sin aplicarlo", async () => {
    const applied: Partial<ReviewQueueFilters>[] = []
    await renderSheet({
      filters: { ...REVIEW_QUEUE_FILTER_DEFAULTS, sender: "banco@ejemplo.com" },
      onApply: (patch) => applied.push(patch),
    })

    const sender = document.querySelector<HTMLInputElement>("#review-sender")
    assert.ok(sender, "falta el campo de remitente")
    await act(async () => {
      writeIntoInput(sender, "otro@ejemplo.com")
    })
    assert.equal(sender.value, "otro@ejemplo.com")

    await act(async () => {
      footerButton("Limpiar filtros").click()
    })

    assert.equal(sender.value, "")
    assert.deepEqual(applied, [])
  })

  it("aplica los filtros desde el pie", async () => {
    const applied: Partial<ReviewQueueFilters>[] = []
    await renderSheet({ onApply: (patch) => applied.push(patch) })

    await act(async () => {
      footerButton("Aplicar").click()
    })

    assert.equal(applied.length, 1)
    assert.equal(applied[0].tab, REVIEW_QUEUE_FILTER_DEFAULTS.tab)
    assert.equal(applied[0].sender, "")
  })
})
