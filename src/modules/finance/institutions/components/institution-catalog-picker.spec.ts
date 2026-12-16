import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { InstitutionCatalogPicker } from "./institution-catalog-picker.tsx"

function renderPicker(): string {
  return renderToStaticMarkup(
    createElement(InstitutionCatalogPicker, {
      filter: "bank",
      onFilterChange: () => {},
      onSelectEntry: () => {},
      onStartBlank: () => {},
    })
  )
}

describe("InstitutionCatalogPicker", () => {
  it("pinta cada entrada popular con la card compacta de institución", () => {
    const html = renderPicker()

    assert.match(html, /aria-label="Abrir Banreservas"/)
    assert.match(html, /Banco · República Dominicana/)
    assert.match(html, /rounded-2xl/)
  })

  it("mantiene la búsqueda de marca y el alta en blanco", () => {
    const html = renderPicker()

    assert.match(html, /Buscar banco o marca/)
    assert.match(html, /Otra institución/)
  })
})
