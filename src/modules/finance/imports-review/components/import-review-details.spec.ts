import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { ImportReviewDetails } from "@/src/modules/finance/imports-review/components/import-review-details"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { ImportReviewItem } from "@/src/modules/finance/shared/types/entities.types"

const DISPLAY: FinanceMoneyDisplay = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "es-DO",
}

function item(
  overrides: Partial<ImportReviewItem["candidate"]> = {}
): ImportReviewItem {
  return {
    id: "review-1",
    signalId: "signal-1",
    sourceEmailMessageId: "message-1",
    reviewReason: "NO_LEDGER_TARGET",
    createdAt: "2026-11-10T14:31:00.000Z",
    updatedAt: "2026-11-10T14:31:00.000Z",
    candidate: {
      amount: 1250,
      currency: "DOP",
      transactionDate: "2026-11-10T14:30:00.000Z",
      suggestedTransactionDate: null,
      merchant: "Supermercado Ejemplo",
      bankReference: "REF-8891",
      movementClass: "PURCHASE",
      last4: "4821",
      accountNumberLast4: null,
      ...overrides,
    },
  }
}

function renderDetails(props: {
  review: ImportReviewItem
  reason?: string | null
  isStillPending?: boolean
}): string {
  return renderToStaticMarkup(
    createElement(ImportReviewDetails, {
      item: props.review,
      reason: props.reason ?? props.review.reviewReason,
      isStillPending: props.isStillPending ?? false,
      display: DISPLAY,
    })
  )
}

describe("ImportReviewDetails", () => {
  it("muestra movimiento, monto, motivo, fecha, comercio, referencia y producto", () => {
    const html = renderDetails({ review: item() })

    assert.match(html, /Compra/)
    assert.match(html, /1,250/)
    assert.match(html, /No se identificó la cuenta ni la tarjeta/)
    assert.match(html, /Fecha/)
    assert.match(html, /Supermercado Ejemplo/)
    assert.match(html, /REF-8891/)
    assert.match(html, /Tarjeta \*\*\*\*4821/)
    assert.match(html, /En revisión desde/)
  })

  it("avisa cuando el import sigue en revisión con el motivo nuevo", () => {
    const html = renderDetails({
      review: item(),
      reason: "CARD_PAYMENT_SOURCE_ACCOUNT_AMBIGUOUS",
      isStillPending: true,
    })

    assert.match(html, /El import sigue en revisión/)
    assert.match(html, /Varias cuentas de origen coinciden/)
  })

  it("usa los textos de reemplazo sin monto, movimiento ni recepción", () => {
    const html = renderDetails({
      review: {
        ...item({
          amount: null,
          currency: null,
          movementClass: null,
          transactionDate: null,
          suggestedTransactionDate: null,
          merchant: null,
          bankReference: null,
          last4: null,
          accountNumberLast4: null,
        }),
        reviewReason: null,
        createdAt: "",
      },
    })

    assert.match(html, /Movimiento del correo/)
    assert.match(html, /Sin monto/)
    assert.match(html, /Sin motivo indicado/)
    assert.doesNotMatch(html, /En revisión desde/)
  })
})
