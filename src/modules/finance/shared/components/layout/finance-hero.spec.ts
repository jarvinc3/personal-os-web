import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { FinanceHero } from "@/src/modules/finance/shared/components/layout/finance-hero"
import { FinanceHeroActions } from "@/src/modules/finance/shared/components/layout/finance-hero-actions"
import { FinanceHeroHeading } from "@/src/modules/finance/shared/components/layout/finance-hero-heading"
import { FinanceHeroTotal } from "@/src/modules/finance/shared/components/layout/finance-hero-total"

describe("FinanceHero", () => {
  it("pinta el grid de fondo y la columna de contenido", () => {
    const markup = renderToStaticMarkup(
      createElement(
        FinanceHero,
        {},
        createElement(FinanceHeroHeading, { label: "Patrimonio neto" })
      )
    )

    assert.match(markup, /opacity-\[0\.35\]/)
    assert.match(markup, /Patrimonio neto/)
  })

  it("coloca el control de la esquina cuando se pasa", () => {
    const markup = renderToStaticMarkup(
      createElement(FinanceHero, {
        corner: createElement("button", { type: "button" }, "DOP"),
      })
    )

    assert.match(markup, /absolute top-3 right-3 z-10/)
    assert.match(markup, /DOP/)
  })

  it("el importe sin enlace no pinta ancla", () => {
    const markup = renderToStaticMarkup(
      createElement(FinanceHeroTotal, {}, "RD$ 12,000.00")
    )

    assert.match(markup, /<h2/)
    assert.doesNotMatch(markup, /href=/)
    assert.match(markup, /tabular-nums/)
  })

  it("el grupo de acciones es una región con nombre y se esconde vacío", () => {
    const markup = renderToStaticMarkup(
      createElement(FinanceHeroActions, { label: "Pendientes" })
    )

    assert.match(markup, /role="group"/)
    assert.match(markup, /aria-label="Pendientes"/)
    assert.match(markup, /empty:hidden/)
  })
})
