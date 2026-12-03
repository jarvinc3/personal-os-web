import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { viewSuggestionText } from "./view-suggestion-label.ts"
import type { ViewSuggestion } from "@/src/modules/intelligence/types/view-suggestions.types.ts"

const formatLimit = (limit: string, currency: string) =>
  `${currency} ${Number(limit).toLocaleString("en-US")}`

const BASE: ViewSuggestion = {
  id: "suggestion-1",
  label: "Etiqueta del modelo",
  prompt: "¿Cómo voy con Alimentación?",
}

const USAGE_BADGE = {
  kind: "budget_usage" as const,
  categoryName: "Alimentación",
  percentUsed: 117,
  limit: "6500.00",
  currency: "DOP",
}

describe("viewSuggestionText", () => {
  it("pinta el uso con su categoría y porcentaje", () => {
    assert.equal(
      viewSuggestionText({ ...BASE, badge: USAGE_BADGE }, formatLimit),
      "Alimentación 117%"
    )
  })

  it("conserva un decimal cuando el porcentaje lo trae", () => {
    assert.equal(
      viewSuggestionText(
        { ...BASE, badge: { ...USAGE_BADGE, percentUsed: 117.5 } },
        formatLimit
      ),
      "Alimentación 117.5%"
    )
  })

  it("pinta el tope con el dinero formateado", () => {
    assert.equal(
      viewSuggestionText(
        { ...BASE, badge: { ...USAGE_BADGE, kind: "budget_limit" } },
        formatLimit
      ),
      "Tope DOP 6,500"
    )
  })

  it("usa la etiqueta del modelo cuando no hay badge", () => {
    assert.equal(viewSuggestionText(BASE, formatLimit), "Etiqueta del modelo")
    assert.equal(
      viewSuggestionText({ ...BASE, badge: null }, formatLimit),
      "Etiqueta del modelo"
    )
  })
})
