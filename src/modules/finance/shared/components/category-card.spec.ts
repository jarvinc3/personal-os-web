import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { CategoryCard, subcategoryCountLabel } from "./category-card.tsx"

function renderCard(props: Partial<Parameters<typeof CategoryCard>[0]> = {}) {
  return renderToStaticMarkup(
    createElement(CategoryCard, {
      name: "Comida",
      icon: "burger",
      isSystem: false,
      ...props,
    })
  )
}

describe("subcategoryCountLabel", () => {
  it("usa el singular para una sola subcategoría", () => {
    assert.equal(subcategoryCountLabel(1), "1 subcategoría")
  })

  it("usa el plural para el resto", () => {
    assert.equal(subcategoryCountLabel(2), "2 subcategorías")
    assert.equal(subcategoryCountLabel(0), "0 subcategorías")
  })
})

describe("CategoryCard", () => {
  it("pinta el nombre y las subcategorías de la categoría", () => {
    const html = renderCard({ description: subcategoryCountLabel(3) })

    assert.match(html, /Comida/)
    assert.match(html, /3 subcategorías/)
  })

  it("nombra la categoría vacía y deja el icono de etiquetas", () => {
    const html = renderCard({ name: "   ", icon: null })

    assert.match(html, /Nueva categoría/)
    assert.match(html, /lucide-tags/)
  })

  it("no pinta la marca de propiedad por defecto y la respeta con showOwnership", () => {
    assert.doesNotMatch(renderCard({ isSystem: true }), /aria-label="Sistema"/)
    const html = renderCard({ isSystem: true, showOwnership: true })
    assert.match(html, /aria-label="Sistema"/)
    assert.match(html, /lucide-lock/)
  })
})
