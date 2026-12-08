import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { buildCreateInstitutionBody } from "./institution-payloads.ts"

describe("buildCreateInstitutionBody", () => {
  it("rejects a blank name", () => {
    const built = buildCreateInstitutionBody({ name: "   " })
    assert.deepEqual(built, { ok: false, error: "Nombre obligatorio" })
  })

  it("normalizes the optional fields on create", () => {
    const built = buildCreateInstitutionBody({
      name: "  Banco Popular  ",
      color: " #ff0000 ",
      country: "do",
      type: "bank",
      shortName: " Popular ",
      sortOrder: "12",
      domain: "Popular.COM.DO",
    })
    assert.deepEqual(built, {
      ok: true,
      body: {
        name: "Banco Popular",
        color: "#ff0000",
        country: "DO",
        type: "bank",
        shortName: "Popular",
        domain: "popular.com.do",
        sortOrder: 12,
      },
    })
  })

  it("omits the optional fields that are missing on create", () => {
    const built = buildCreateInstitutionBody({ name: "Efectivo" })
    assert.deepEqual(built, { ok: true, body: { name: "Efectivo" } })
  })

  it("clears the clearable fields on update", () => {
    const built = buildCreateInstitutionBody(
      { name: "Efectivo" },
      { isUpdate: true }
    )
    assert.deepEqual(built, {
      ok: true,
      body: { name: "Efectivo", color: null, shortName: null, domain: null },
    })
  })

  it("keeps a sort order of zero, which is a valid position", () => {
    const built = buildCreateInstitutionBody({
      name: "Efectivo",
      sortOrder: "0",
    })
    assert.deepEqual(built, {
      ok: true,
      body: { name: "Efectivo", sortOrder: 0 },
    })
  })

  it("omits a sort order that only has spaces", () => {
    const built = buildCreateInstitutionBody({ name: "Banco", sortOrder: "  " })
    assert.deepEqual(built, { ok: true, body: { name: "Banco" } })
  })

  it("rejects a sort order that is not a non-negative whole number", () => {
    assert.deepEqual(
      buildCreateInstitutionBody({ name: "Banco", sortOrder: "1.5" }),
      {
        ok: false,
        error: "El orden debe ser un número entero",
      }
    )
    assert.deepEqual(
      buildCreateInstitutionBody({ name: "Banco", sortOrder: "-2" }),
      { ok: false, error: "El orden debe ser un número entero" }
    )
  })
})
