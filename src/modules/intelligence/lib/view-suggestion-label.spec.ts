import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { viewSuggestionText } from "./view-suggestion-label.ts"
import type { ViewSuggestion } from "@/src/modules/intelligence/types/view-suggestions.types.ts"

const formatLimit = (limit: string | number, currency: string) =>
  `${currency} ${Number(limit).toLocaleString("en-US")}`

const BASE: ViewSuggestion = {
  id: "suggestion-1",
  label: "Etiqueta del modelo",
  prompt: "¿Cómo voy con Alimentación?",
}

describe("viewSuggestionText", () => {
  it("paints the usage badge with its category and percentage", () => {
    assert.equal(
      viewSuggestionText(
        {
          ...BASE,
          badge: {
            kind: "budget_usage",
            categoryName: "Alimentación",
            percentUsed: 117.4,
          },
        },
        formatLimit
      ),
      "Alimentación 117%"
    )
  })

  it("paints the limit badge with money", () => {
    assert.equal(
      viewSuggestionText(
        {
          ...BASE,
          badge: {
            kind: "budget_limit",
            categoryName: "Alimentación",
            limit: "6500",
            currency: "DOP",
          },
        },
        formatLimit
      ),
      "Tope DOP 6,500"
    )
  })

  it("falls back to the model label when the badge has no data", () => {
    assert.equal(
      viewSuggestionText(
        {
          ...BASE,
          badge: { kind: "budget_usage", categoryName: "Alimentación" },
        },
        formatLimit
      ),
      "Etiqueta del modelo"
    )
    assert.equal(viewSuggestionText(BASE, formatLimit), "Etiqueta del modelo")
  })
})
