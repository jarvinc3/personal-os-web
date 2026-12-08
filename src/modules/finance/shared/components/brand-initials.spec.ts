import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { brandInitials } from "./brand-initials.ts"

describe("brandInitials", () => {
  it("takes the first letter of the first two words", () => {
    assert.equal(brandInitials("Banco Popular"), "BP")
    assert.equal(brandInitials("  Banco   Popular  "), "BP")
  })

  it("uses the first two letters of a single word", () => {
    assert.equal(brandInitials("Visa"), "VI")
  })

  it("falls back to a question mark when there is no name", () => {
    assert.equal(brandInitials("   "), "?")
    assert.equal(brandInitials(""), "?")
  })
})
