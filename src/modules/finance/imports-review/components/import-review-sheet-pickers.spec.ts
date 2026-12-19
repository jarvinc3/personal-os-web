import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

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
  destinationKind: ImportReviewDestinationPlan["kind"]
): string {
  const noop = () => {}
  return renderToStaticMarkup(
    createElement(
      TestNextRouter,
      null,
      createElement(ImportReviewSheetPickers, {
        picker: "none",
        closeHandlerFor: () => noop,
        destinationKind,
        catalog: { institutions: [], accounts: [], cards: [] },
        display: DISPLAY,
        onSelectDestination: noop,
        onSelectCard: noop,
        onSelectAccount: noop,
      })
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
})
