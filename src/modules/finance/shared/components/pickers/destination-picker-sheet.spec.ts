import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { act, createElement } from "react"

import type {
  FinanceAccount,
  FinanceInstitution,
} from "@/src/modules/finance/shared/types/entities.types"
import { TestNextRouter } from "@/src/shared/lib/fixtures/test-next-router"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

type DestinationPickerSheetModule =
  typeof import("@/src/modules/finance/shared/components/pickers/destination-picker-sheet")

let dom: Awaited<ReturnType<typeof installTestDom>>
let sheet: DestinationPickerSheetModule

const DISPLAY = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "es-DO",
}

const INSTITUTION: FinanceInstitution = {
  id: "bank-1",
  name: "Banco Prueba",
  type: "bank",
  color: null,
  logoUrl: null,
  country: null,
  isActive: true,
}

const ACCOUNT: FinanceAccount = {
  id: "account-1",
  institutionId: "bank-1",
  institutionName: "Banco Prueba",
  name: "Cuenta corriente",
  type: "CHECKING",
  currency: "DOP",
  accountNumberLast4: "1234",
  balance: "1000.00",
  earmarkedAmount: "0.00",
  freeBalance: "1000.00",
  color: null,
  isActive: true,
  createdAt: "2026-12-01T12:00:00.000Z",
  updatedAt: "2026-12-01T12:00:00.000Z",
}

before(async () => {
  dom = await installTestDom()
  sheet =
    await import("@/src/modules/finance/shared/components/pickers/destination-picker-sheet")
})

beforeEach(async () => {
  await dom.render(null)
})

after(async () => {
  await dom?.cleanup()
})

function findButton(text: string): HTMLButtonElement | undefined {
  return Array.from(
    document.querySelectorAll<HTMLButtonElement>("button")
  ).find((button) => (button.textContent ?? "").includes(text))
}

function titleText(): string {
  return document.querySelector('[data-slot="drawer-title"]')?.textContent ?? ""
}

function descriptionText(): string {
  return (
    document.querySelector('[data-slot="drawer-description"]')?.textContent ??
    ""
  )
}

async function renderSheet(input: {
  title?: string
  description?: string
  noneLabel?: string
  onSelect?: (destination: string) => void
}): Promise<void> {
  await dom.render(
    createElement(
      TestNextRouter,
      null,
      createElement(sheet.DestinationPickerSheet, {
        open: true,
        onOpenChange: () => {},
        institutions: [INSTITUTION],
        accounts: [ACCOUNT],
        cards: [],
        display: DISPLAY,
        accountsOnly: true,
        ...(input.noneLabel ? { noneLabel: input.noneLabel } : {}),
        title: input.title,
        description: input.description,
        onSelect: input.onSelect ?? (() => {}),
      })
    )
  )
}

describe("DestinationPickerSheet", () => {
  it("muestra el encabezado genérico y el nombre de la institución al entrar", async () => {
    await renderSheet({})
    assert.equal(titleText(), "Seleccionar institución")

    const institution = findButton("Banco Prueba")
    assert.ok(institution, "falta la card de la institución")
    await act(async () => {
      institution.click()
    })
    assert.equal(titleText(), "Banco Prueba")
  })

  it("pinta la fila de todas como card con icono redondo y sin chevron", async () => {
    await renderSheet({ noneLabel: "Todas las cuentas y tarjetas" })
    const none = findButton("Todas las cuentas y tarjetas")
    assert.ok(none, "falta la fila de todas")
    assert.match(none.className, /rounded-2xl/)
    assert.match(none.className, /border-border/)
    assert.match(none.className, /bg-card/)
    assert.match(none.className, /cursor-pointer/)
    const media = none.querySelector("[data-slot='item-media']")
    assert.equal(media?.getAttribute("data-variant"), "icon")
    assert.equal(none.querySelector(".lucide-chevron-down"), null)
    assert.equal(none.querySelector(".lucide-chevron-right"), null)
  })

  it("muestra el paso y su propósito, y mantiene el paso al entrar a la institución", async () => {
    await renderSheet({
      title: "Paso 2 de 3 · Cuenta de destino",
      description: "Elige dónde recibirás el dinero.",
    })

    assert.equal(titleText(), "Paso 2 de 3 · Cuenta de destino")
    assert.equal(descriptionText(), "Elige dónde recibirás el dinero.")

    const institution = findButton("Banco Prueba")
    assert.ok(institution, "falta la card de la institución")
    await act(async () => {
      institution.click()
    })

    assert.equal(titleText(), "Paso 2 de 3 · Cuenta de destino")
    assert.equal(descriptionText(), "Banco Prueba")
    assert.ok(findButton("Atrás"), "falta el botón Atrás del drill-down")

    const back = findButton("Atrás")
    assert.ok(back)
    await act(async () => {
      back.click()
    })
    assert.equal(descriptionText(), "Elige dónde recibirás el dinero.")
    assert.equal(titleText(), "Paso 2 de 3 · Cuenta de destino")
  })
})
