import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { RecurringPatternCard } from "@/src/modules/finance/subscriptions/components/recurring/recurring-pattern-card"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceCategory,
  FinanceRecurringPattern,
} from "@/src/modules/finance/shared/types/entities.types"

const DISPLAY: FinanceMoneyDisplay = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "es-DO",
}

const CATEGORY: FinanceCategory = {
  id: "cat-1",
  name: "Ocio",
  icon: "ocio",
  color: "#AA0000",
  parentId: null,
  isSystem: false,
  type: "EXPENSE",
  createdAt: "2026-01-01T00:00:00.000Z",
}

function pattern(
  overrides: Partial<FinanceRecurringPattern> = {}
): FinanceRecurringPattern {
  return {
    id: "pattern-1",
    merchantName: "Netflix",
    logoUrl: null,
    avgAmount: "580.00",
    currency: "DOP",
    frequency: 30,
    nextExpectedDate: "2026-11-01",
    categoryId: null,
    status: "SUGGESTED",
    ...overrides,
  } as FinanceRecurringPattern
}

function render(input: {
  item?: FinanceRecurringPattern
  categories?: FinanceCategory[]
  actions?: string
}): string {
  return renderToStaticMarkup(
    createElement(RecurringPatternCard, {
      pattern: input.item ?? pattern(),
      categories: input.categories ?? [],
      display: DISPLAY,
      actions: input.actions,
    })
  )
}

describe("RecurringPatternCard", () => {
  it("muestra el monto y la frecuencia del cobro detectado", () => {
    const html = render({})

    assert.match(html, /Netflix/)
    assert.match(html, /580/)
    assert.match(html, /mensual/)
  })

  it("toma la categoria del catalogo cuando el patron la trae", () => {
    const html = render({
      item: pattern({ categoryId: "cat-1" }),
      categories: [CATEGORY],
    })

    assert.match(html, /ocio/)
  })

  it("si la categoria no esta cargada se queda sin chip", () => {
    const html = render({
      item: pattern({ categoryId: "cat-gone" }),
      categories: [CATEGORY],
    })

    assert.doesNotMatch(html, /ocio/)
    assert.match(html, /Netflix/)
  })

  it("las acciones del footer aparecen cuando se pasan", () => {
    const html = render({ actions: "Confirmar" })

    assert.match(html, /Confirmar/)
  })

  it("sin acciones solo queda el contexto del cobro", () => {
    const html = render({})

    assert.doesNotMatch(html, /Confirmar/)
  })
})
