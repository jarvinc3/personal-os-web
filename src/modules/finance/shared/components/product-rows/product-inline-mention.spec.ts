import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { ProductInlineMention } from "./product-inline-mention.tsx"

describe("ProductInlineMention", () => {
  it("enlaza la mención cuando hay destino", () => {
    const markup = renderToStaticMarkup(
      createElement(
        ProductInlineMention,
        { href: "/finance/cards/card-1" },
        "Visa"
      )
    )
    assert.match(markup, /<a /)
    assert.match(markup, /Visa/)
  })

  it("usa un botón cuando la mención abre algo", () => {
    const markup = renderToStaticMarkup(
      createElement(ProductInlineMention, { onPress: () => {} }, "Visa")
    )
    assert.match(markup, /<button/)
  })

  it("desactiva la mención apagada y no la convierte en enlace", () => {
    const markup = renderToStaticMarkup(
      createElement(
        ProductInlineMention,
        { href: "/finance/cards/card-1", onPress: () => {}, disabled: true },
        "Visa"
      )
    )
    assert.doesNotMatch(markup, /<a /)
    assert.match(markup, /cursor-not-allowed/)
  })

  it("pinta el texto solo cuando no hay destino ni acción", () => {
    const markup = renderToStaticMarkup(
      createElement(ProductInlineMention, {}, "Visa")
    )
    assert.doesNotMatch(markup, /<a /)
    assert.doesNotMatch(markup, /<button/)
    assert.match(markup, /Visa/)
  })
})
