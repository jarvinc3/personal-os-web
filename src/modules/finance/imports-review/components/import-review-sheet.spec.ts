import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { ImportReviewSheet } from "@/src/modules/finance/imports-review/components/import-review-sheet"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"

const DISPLAY: FinanceMoneyDisplay = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "es-DO",
}

describe("ImportReviewSheet", () => {
  it("no abre la hoja sin import aunque la ruta la pida", () => {
    const html = renderToStaticMarkup(
      createElement(ImportReviewSheet, {
        open: true,
        onOpenChange: () => {},
        item: null,
        display: DISPLAY,
      })
    )

    assert.equal(html, "")
  })

  it("mantiene la hoja cerrada si la ruta ya no está abierta", () => {
    const html = renderToStaticMarkup(
      createElement(ImportReviewSheet, {
        open: false,
        onOpenChange: () => {},
        item: {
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
          },
        },
        display: DISPLAY,
      })
    )

    assert.equal(html, "")
  })
})
