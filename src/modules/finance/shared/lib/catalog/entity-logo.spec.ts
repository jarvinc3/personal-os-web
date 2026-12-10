import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { storedLogoFiles } from "./entity-logo.ts"

describe("storedLogoFiles", () => {
  it("entrega el logo guardado con el nombre de la entidad", () => {
    const [logo] = storedLogoFiles({
      logoUrl: "https://cdn/logo.png",
      name: "Banco Nacional",
    })

    assert.equal(logo.url, "https://cdn/logo.png")
    assert.equal(logo.name, "Banco Nacional")
    assert.equal(logo.category, "image")
  })

  it("no inventa un logo cuando la entidad no tiene", () => {
    assert.deepEqual(storedLogoFiles({ logoUrl: null, name: "X" }), [])
    assert.deepEqual(storedLogoFiles({ logoUrl: undefined, name: "X" }), [])
  })

  it("cae en un nombre legible cuando la entidad no tiene", () => {
    const [logo] = storedLogoFiles({
      logoUrl: "https://cdn/logo.png",
      name: "  ",
    })

    assert.equal(logo.name, "Logo")
  })
})
