import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  categoryTypeFrom,
  defaultCategoryTypeForMerchantKind,
} from "./merchant-form.ts"

describe("defaultCategoryTypeForMerchantKind", () => {
  it("sugiere INCOME para un origen y EXPENSE para un comercio", () => {
    assert.equal(defaultCategoryTypeForMerchantKind("ORIGIN"), "INCOME")
    assert.equal(defaultCategoryTypeForMerchantKind("MERCHANT"), "EXPENSE")
  })
})

describe("categoryTypeFrom", () => {
  it("usa EXPENSE por defecto para un comercio", () => {
    assert.equal(categoryTypeFrom(null, undefined), "EXPENSE")
  })

  it("usa el tipo de la categoría elegida si no hay uno a mano", () => {
    assert.equal(categoryTypeFrom(null, "INCOME"), "INCOME")
  })

  it("respeta el tipo elegido a mano por encima del de la categoría", () => {
    assert.equal(categoryTypeFrom("EXPENSE", "INCOME"), "EXPENSE")
  })

  it("acepta INCOME como respaldo para un origen", () => {
    assert.equal(categoryTypeFrom(null, undefined, "INCOME"), "INCOME")
  })
})
