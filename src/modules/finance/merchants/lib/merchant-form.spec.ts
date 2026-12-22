import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { defaultCategoryTypeForMerchantKind } from "./merchant-form.ts"

describe("defaultCategoryTypeForMerchantKind", () => {
  it("sugiere INCOME para un origen y EXPENSE para un comercio", () => {
    assert.equal(defaultCategoryTypeForMerchantKind("ORIGIN"), "INCOME")
    assert.equal(defaultCategoryTypeForMerchantKind("MERCHANT"), "EXPENSE")
  })
})
