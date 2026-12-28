import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  accountNumberPolicy,
  defaultAccountTypeForInstitution,
} from "./account-number-policy.ts"

describe("accountNumberPolicy", () => {
  it("exige número a corriente y ahorros de banco y cooperativa", () => {
    for (const accountType of ["CHECKING", "SAVINGS"] as const) {
      for (const institutionType of ["bank", "credit_union"] as const) {
        const policy = accountNumberPolicy({ accountType, institutionType })
        assert.equal(policy.requiredOnCreate, true)
        assert.equal(policy.label, "Número de cuenta")
      }
    }
  })

  it("deja el número opcional en inversión sin importar la institución", () => {
    const policy = accountNumberPolicy({
      accountType: "INVESTMENT",
      institutionType: "bank",
    })

    assert.equal(policy.requiredOnCreate, false)
    assert.equal(policy.isReference, true)
    assert.equal(policy.label, "Referencia")
  })

  it("deja el número opcional en una billetera digital", () => {
    const policy = accountNumberPolicy({
      accountType: "SAVINGS",
      institutionType: "digital_wallet",
    })

    assert.equal(policy.requiredOnCreate, false)
    assert.equal(policy.isReference, false)
    assert.equal(policy.label, "Número de cuenta")
  })

  it("no pide número para una cuenta de efectivo", () => {
    const policy = accountNumberPolicy({ accountType: "CASH" })

    assert.equal(policy.requiredOnCreate, false)
    assert.equal(
      policy.optionalDescription,
      "El efectivo no usa número de cuenta."
    )
  })
})

describe("defaultAccountTypeForInstitution", () => {
  it("abre una cuenta de inversión para un fondo o casa de bolsa", () => {
    assert.equal(defaultAccountTypeForInstitution("broker"), "INVESTMENT")
  })

  it("mantiene corriente para los demás tipos", () => {
    assert.equal(defaultAccountTypeForInstitution("bank"), "CHECKING")
    assert.equal(defaultAccountTypeForInstitution("digital_wallet"), "CHECKING")
    assert.equal(defaultAccountTypeForInstitution(null), "CHECKING")
  })
})
