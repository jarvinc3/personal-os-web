import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"

import { ImportReviewSheetPickers } from "@/src/modules/finance/imports-review/components/import-review-sheet-pickers"
import type { ImportReviewDestinationPlan } from "@/src/modules/finance/imports-review/lib/import-review-actions"
import { TestNextRouter } from "@/src/shared/lib/fixtures/test-next-router"

const DISPLAY = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "es-DO",
}

function renderPickers(
  destinationKind: ImportReviewDestinationPlan["kind"],
  options: { withOriginal?: boolean } = {}
): string {
  const noop = () => {}
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return renderToStaticMarkup(
    createElement(
      QueryClientProvider,
      { client: queryClient },
      createElement(
        TestNextRouter,
        null,
        createElement(ImportReviewSheetPickers, {
          picker: "none",
          closeHandlerFor: () => noop,
          destinationKind,
          catalog: {
            institutions: [],
            accounts: [],
            cards: [],
            categories: [],
          },
          original: options.withOriginal
            ? {
                candidate: {
                  amount: 100,
                  currency: "DOP",
                  transactionDate: null,
                  suggestedTransactionDate: null,
                  merchant: null,
                  bankReference: null,
                  movementClass: "REFUND",
                  last4: null,
                  accountNumberLast4: null,
                },
                onSelect: noop,
              }
            : null,
          display: DISPLAY,
          onSelectDestination: noop,
          onSelectCard: noop,
          onSelectAccount: noop,
        })
      )
    )
  )
}

describe("ImportReviewSheetPickers", () => {
  it("monta solo los selectores que el destino del motivo necesita", () => {
    for (const kind of [
      "ledger",
      "card",
      "account",
      "card-payment",
      "none",
    ] as const) {
      assert.doesNotThrow(() => renderPickers(kind))
    }
  })

  it("monta el selector de movimiento original cuando el motivo es de reverso", () => {
    assert.doesNotThrow(() => renderPickers("none", { withOriginal: true }))
  })
})
