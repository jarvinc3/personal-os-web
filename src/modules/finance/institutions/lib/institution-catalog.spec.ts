import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  catalogEntryDisplayName,
  filterCatalog,
  findCatalogEntryByBrand,
  type InstitutionCatalogEntry,
} from "./institution-catalog.ts"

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

const ENTRIES: InstitutionCatalogEntry[] = [
  entry({
    id: "banreservas",
    name: "Banco de Reservas de la República Dominicana",
    shortName: "Banreservas",
    type: "bank",
    domain: "banreservas.com",
    emailDomains: ["banreservas.com", "banreservas.com.do"],
    color: "#C8102E",
  }),
  entry({
    id: "qik",
    name: "Qik Banco Digital Dominicano, S.A. – Banco Múltiple",
    shortName: "Qik",
    type: "bank",
    subtype: "neobanco",
    domain: "qik.do",
    color: "#F26A1B",
  }),
  entry({
    id: "coopsanjose",
    name: "Cooperativa San José",
    shortName: "Coop San José",
    type: "credit_union",
    subtype: "cooperativa",
  }),
  entry({
    id: "alcanza",
    name: "Alcanza",
    shortName: "Alcanza",
    type: "broker",
    subtype: "fondo",
    domain: "alcanza.com.do",
  }),
  entry({
    id: "yappy",
    name: "Yappy",
    shortName: "Yappy",
    type: "digital_wallet",
    subtype: "billetera_digital",
    country: "PA",
  }),
]

describe("filterCatalog", () => {
  it("agrupa por tipo y conserva el orden del catálogo", () => {
    const banks = filterCatalog(ENTRIES, "bank")

    assert.deepEqual(
      banks.map((item) => item.shortName),
      ["Banreservas", "Qik"]
    )
  })

  it("incluye fondos e inversiones en su grupo y no en bancos", () => {
    assert.deepEqual(
      filterCatalog(ENTRIES, "broker").map((item) => item.name),
      ["Alcanza"]
    )
    assert.equal(
      filterCatalog(ENTRIES, "bank").some((item) => item.id === "alcanza"),
      false
    )
  })

  it("separa cooperativas y billeteras", () => {
    assert.deepEqual(
      filterCatalog(ENTRIES, "credit_union").map((item) => item.id),
      ["coopsanjose"]
    )
    assert.deepEqual(
      filterCatalog(ENTRIES, "digital_wallet").map((item) => item.id),
      ["yappy"]
    )
  })

  it("sin coincidencias devuelve una lista vacía y no muta la original", () => {
    const before = ENTRIES.length

    assert.deepEqual(filterCatalog([], "bank"), [])
    filterCatalog(ENTRIES, "bank")

    assert.equal(ENTRIES.length, before)
  })
})

describe("findCatalogEntryByBrand", () => {
  it("reconoce la marca por dominio, sin importar mayúsculas ni www", () => {
    const found = findCatalogEntryByBrand(ENTRIES, {
      name: "Algo",
      domain: "WWW.Alcanza.com.do",
    })

    assert.equal(found?.id, "alcanza")
    assert.equal(found?.type, "broker")
  })

  it("reconoce un dominio de correo de la entrada", () => {
    const found = findCatalogEntryByBrand(ENTRIES, {
      name: "Otro nombre",
      domain: "banreservas.com.do",
    })

    assert.equal(found?.id, "banreservas")
  })

  it("reconoce la marca por nombre corto cuando no coincide el dominio", () => {
    const found = findCatalogEntryByBrand(ENTRIES, {
      name: "Qik",
      domain: "otro.do",
    })

    assert.equal(found?.id, "qik")
    assert.equal(found?.type, "bank")
  })

  it("devuelve null si la marca no está en el catálogo", () => {
    assert.equal(
      findCatalogEntryByBrand(ENTRIES, {
        name: "Marca nueva",
        domain: "marcanueva.do",
      }),
      null
    )
  })
})

describe("catalogEntryDisplayName", () => {
  it("prefiere el nombre corto y cae al nombre completo si falta", () => {
    assert.equal(catalogEntryDisplayName(ENTRIES[0]), "Banreservas")
    assert.equal(
      catalogEntryDisplayName({
        name: "Nombre completo",
        shortName: "  ",
      }),
      "Nombre completo"
    )
  })
})
