import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

import { ImportReviewCard } from "@/src/modules/finance/imports-review/components/import-review-card"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  ImportReviewCandidate,
  ImportReviewItem,
} from "@/src/modules/finance/shared/types/entities.types"

const DISPLAY: FinanceMoneyDisplay = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "es-DO",
}

const CANDIDATE: ImportReviewCandidate = {
  amount: 580.5,
  currency: "DOP",
  transactionDate: "2026-10-13T00:00:00.000Z",
  suggestedTransactionDate: null,
  merchant: "Netflix",
  bankReference: "REF-1",
  movementClass: "CARD_PURCHASE",
  last4: "1234",
  accountNumberLast4: null,
}

function candidate(
  overrides: Partial<ImportReviewCandidate> = {}
): ImportReviewCandidate {
  return { ...CANDIDATE, ...overrides }
}

function item(overrides: Partial<ImportReviewItem> = {}): ImportReviewItem {
  return {
    id: "review-1",
    signalId: "signal-1",
    sourceEmailMessageId: "message-1",
    reviewReason: "MERCHANT_UNKNOWN",
    createdAt: "2026-10-14T12:00:00.000Z",
    updatedAt: "2026-10-14T12:00:00.000Z",
    candidate: CANDIDATE,
    ...overrides,
  }
}

let dom: Awaited<ReturnType<typeof installTestDom>>

before(async () => {
  dom = await installTestDom()
})

after(async () => {
  await dom?.cleanup()
})

function render(review: ImportReviewItem, onPress?: () => void): string {
  return renderToStaticMarkup(
    createElement(ImportReviewCard, { item: review, display: DISPLAY, onPress })
  )
}

describe("ImportReviewCard", () => {
  it("muestra el movimiento detectado con su importe y sus datos", () => {
    const html = render(item())

    assert.match(html, /Netflix/)
    assert.match(html, /580\.50/)
    assert.match(html, /Referencia/)
    assert.match(html, /En revisión desde/)
  })

  it("sin movimiento reconocido titula el correo", () => {
    const html = render(
      item({
        candidate: candidate({
          movementClass: null,
          merchant: null,
          bankReference: null,
          transactionDate: null,
          suggestedTransactionDate: null,
        }),
      })
    )

    assert.match(html, /Movimiento del correo/)
  })

  it("un correo sin fecha ni comercio no deja filas vacias", () => {
    const html = render(
      item({
        candidate: candidate({
          transactionDate: null,
          suggestedTransactionDate: null,
          merchant: null,
          bankReference: null,
          last4: null,
          accountNumberLast4: null,
          amount: null,
          currency: null,
        }),
      })
    )

    assert.doesNotMatch(html, /<dl/)
    assert.doesNotMatch(html, /Comercio/)
    assert.doesNotMatch(html, /580\.50/)
  })

  it("sin fecha de recepcion no agrega el aviso de revision", () => {
    assert.doesNotMatch(render(item({ createdAt: "" })), /En revisión desde/)
  })

  it("se pinta como boton con chevron y foco visible al abrir revision", () => {
    const html = render(item(), () => {})

    assert.match(html, /^<button[^>]*type="button"/)
    assert.match(html, /focus-visible:ring-3/)
    assert.match(html, /lucide-chevron-right/)
  })

  it("avisa al pulsar la card para abrir la hoja de revision", async () => {
    let opened = 0
    await dom.render(
      createElement(ImportReviewCard, {
        item: item(),
        display: DISPLAY,
        onPress: () => {
          opened += 1
        },
      })
    )
    const button = dom.container.querySelector<HTMLButtonElement>("button")
    assert.ok(button, "la card debe ser un botón")
    button.click()
    assert.equal(opened, 1)
  })
})
