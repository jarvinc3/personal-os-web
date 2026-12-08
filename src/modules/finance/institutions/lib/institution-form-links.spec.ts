import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  institutionCardFormHref,
  institutionLoanFormHref,
} from "./institution-form-links.ts"

describe("institution-form-links", () => {
  it("lleva la institución al alta de una tarjeta", () => {
    const href = institutionCardFormHref("institution-1")

    assert.match(href, /^\/finance\/cards\/new\?institutionId=institution-1$/)
  })

  it("lleva la institución al alta de un préstamo", () => {
    const href = institutionLoanFormHref("institution-1")

    assert.match(href, /^\/finance\/loans\/new\?institutionId=institution-1$/)
  })

  it("cambia el destino según el producto", () => {
    assert.notEqual(
      institutionCardFormHref("institution-1"),
      institutionLoanFormHref("institution-1")
    )
  })
})
