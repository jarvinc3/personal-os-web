import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { CategoryCardChip } from "./category-card-chip.tsx"

const base = {
  label: "Comida",
  emoji: "icono",
  variant: "chip" as const,
  disabled: false,
}

describe("CategoryCardChip", () => {
  it("pinta el emoji y el monto en la variante de chip", () => {
    const markup = renderToStaticMarkup(
      createElement(CategoryCardChip, { ...base, amount: "RD$ 500" })
    )
    assert.match(markup, /icono/)
    assert.match(markup, /RD\$ 500/)
    assert.match(markup, /h-7 rounded-full/)
  })

  it("usa el icono de etiquetas cuando no hay emoji", () => {
    const markup = renderToStaticMarkup(
      createElement(CategoryCardChip, { ...base, emoji: null })
    )
    assert.match(markup, /lucide-tags/)
    assert.doesNotMatch(markup, /text-sm leading-none/)
  })

  it("en la variante en línea no pinta el monto aunque lo reciba", () => {
    const markup = renderToStaticMarkup(
      createElement(CategoryCardChip, {
        ...base,
        variant: "inline",
        amount: "RD$ 500",
      })
    )
    assert.doesNotMatch(markup, /RD\$ 500/)
    assert.doesNotMatch(markup, /h-7 rounded-full/)
  })

  it("tiñe el chip con el color de la categoría", () => {
    const markup = renderToStaticMarkup(
      createElement(CategoryCardChip, { ...base, color: "#AA0000" })
    )
    assert.match(markup, /color-mix\(in srgb, #AA0000 18%/)
    assert.doesNotMatch(markup, /bg-muted/)
  })

  it("se vuelve un botón cuando tiene acción y se apaga cuando está deshabilitado", () => {
    const pressable = renderToStaticMarkup(
      createElement(CategoryCardChip, { ...base, onPress: () => {} })
    )
    assert.match(pressable, /<button/)
    assert.match(pressable, /cursor-pointer/)

    const blocked = renderToStaticMarkup(
      createElement(CategoryCardChip, {
        ...base,
        onPress: () => {},
        disabled: true,
      })
    )
    assert.match(blocked, /cursor-not-allowed opacity-50/)
    assert.doesNotMatch(blocked, /cursor-pointer/)
  })

  it("pinta el icono de etiquetas con el color de la categoría", () => {
    const markup = renderToStaticMarkup(
      createElement(CategoryCardChip, {
        ...base,
        emoji: null,
        color: "#c2410c",
      })
    )

    assert.match(markup, /lucide-tags/)
    assert.match(markup, /color:#c2410c/)
  })
})
