import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import type { InstitutionCatalogEntry } from "@/src/modules/finance/institutions/lib/institution-catalog"
import { InstitutionCatalogPicker } from "./institution-catalog-picker.tsx"

function entry(
  overrides: Partial<InstitutionCatalogEntry> &
    Pick<InstitutionCatalogEntry, "id" | "name" | "shortName" | "type">
): InstitutionCatalogEntry {
  return {
    subtype: "banco",
    country: "DO",
    domain: null,
    emailDomains: [],
    matchAliases: [],
    emailSubdomains: true,
    color: null,
    simvRegistration: null,
    notes: null,
    ...overrides,
  }
}

const ENTRIES = [
  entry({
    id: "banreservas",
    name: "Banco de Reservas de la República Dominicana",
    shortName: "Banreservas",
    type: "bank",
    domain: "banreservas.com",
  }),
  entry({
    id: "alcanza",
    name: "Alcanza",
    shortName: "Alcanza",
    type: "broker",
    subtype: "fondo",
    domain: "alcanza.com.do",
  }),
]

function renderPicker({
  filter = "bank",
  pending = false,
  errorMessage = null as string | null,
}: {
  filter?: "bank" | "broker"
  pending?: boolean
  errorMessage?: string | null
} = {}): string {
  return renderToStaticMarkup(
    createElement(InstitutionCatalogPicker, {
      entries: ENTRIES,
      filter,
      onFilterChange: () => {},
      onSelectEntry: () => {},
      onSelectBrand: () => {},
      onStartBlank: () => {},
      pending,
      errorMessage,
      onRetry: () => {},
    })
  )
}

describe("InstitutionCatalogPicker", () => {
  it("pinta las entradas del catálogo global con la card compacta y su meta", () => {
    const html = renderPicker()

    assert.match(html, /aria-label="Abrir Banreservas"/)
    assert.match(html, /Banco · República Dominicana/)
    assert.doesNotMatch(html, /Alcanza/)
  })

  it("muestra las pestañas de los grupos del catálogo", () => {
    const html = renderPicker()

    assert.match(html, /Bancos/)
    assert.match(html, /Cooperativas/)
    assert.match(html, /Fondos e inversiones/)
    assert.match(html, /Billeteras y fintech/)
  })

  it("en el grupo de fondos usa la etiqueta de fondo o casa de bolsa", () => {
    const html = renderPicker({ filter: "broker" })

    assert.match(html, /aria-label="Abrir Alcanza"/)
    assert.match(html, /Fondo o casa de bolsa · República Dominicana/)
  })

  it("mantiene la búsqueda de marca y el alta en blanco", () => {
    const html = renderPicker()

    assert.match(html, /Buscar institución o marca/)
    assert.match(html, /Otra institución/)
  })

  it("muestra la carga y el error con reintento", () => {
    assert.match(renderPicker({ pending: true }), /svg/)
    const errorHtml = renderPicker({ errorMessage: "Sin conexión" })
    assert.match(errorHtml, /Sin conexión/)
    assert.match(errorHtml, /Reintentar/)
  })

  it("avisa cuando el grupo no tiene instituciones", () => {
    const html = renderToStaticMarkup(
      createElement(InstitutionCatalogPicker, {
        entries: [],
        filter: "credit_union",
        onFilterChange: () => {},
        onSelectEntry: () => {},
        onSelectBrand: () => {},
        onStartBlank: () => {},
      })
    )

    assert.match(html, /No hay instituciones en este grupo/)
  })
})
