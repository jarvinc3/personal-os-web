import assert from "node:assert/strict"
import { describe, it } from "node:test"

import type { FinanceInstitution } from "@/src/modules/finance/shared/types/entities.types"
import { accountSchemaFor } from "./account-form.ts"

const accountSchema = accountSchemaFor({ isEdit: false })
const editAccountSchema = accountSchemaFor({ isEdit: true })

function institution(
  id: string,
  type: FinanceInstitution["type"]
): FinanceInstitution {
  return {
    id,
    name: id,
    type,
    color: null,
    logoUrl: null,
    country: "DO",
    isActive: true,
  }
}

const BROKER = institution("inst-broker", "broker")
const WALLET = institution("inst-wallet", "digital_wallet")
const BANK = institution("inst-bank", "bank")
const typedSchema = accountSchemaFor({
  isEdit: false,
  institutions: [BROKER, WALLET, BANK],
})

const validCashAccount = {
  name: "Efectivo",
  type: "CASH" as const,
  currency: "EUR",
  institutionId: "",
  accountNumber: "",
  color: "",
  initialBalance: "",
  isDefaultForInstitution: false,
}

describe("accountSchema", () => {
  it("accepts a cash account without institution or number", () => {
    assert.equal(accountSchema.safeParse(validCashAccount).success, true)
  })

  it("requires an institution for a non-cash account", () => {
    assert.equal(
      accountSchema.safeParse({ ...validCashAccount, type: "CHECKING" })
        .success,
      false
    )
  })

  it("rejects a bank account without a number on create", () => {
    assert.equal(
      accountSchema.safeParse({
        ...validCashAccount,
        type: "CHECKING",
        institutionId: "inst-1",
      }).success,
      false
    )
  })

  it("accepts only the four digits as the number on create", () => {
    assert.equal(
      accountSchema.safeParse({
        ...validCashAccount,
        type: "CHECKING",
        institutionId: "inst-1",
        accountNumber: "0016",
      }).success,
      true
    )
  })

  it("accepts an edit that keeps the stored number", () => {
    assert.equal(
      editAccountSchema.safeParse({
        ...validCashAccount,
        type: "CHECKING",
        institutionId: "inst-1",
      }).success,
      true
    )
  })

  it("rejects a short number on edit", () => {
    assert.equal(
      editAccountSchema.safeParse({
        ...validCashAccount,
        type: "CHECKING",
        institutionId: "inst-1",
        accountNumber: "12",
      }).success,
      false
    )
  })

  it("accepts a broker investment account with no reference", () => {
    assert.equal(
      typedSchema.safeParse({
        ...validCashAccount,
        type: "INVESTMENT",
        institutionId: BROKER.id,
      }).success,
      true
    )
  })

  it("accepts an investment account with no number at any institution", () => {
    assert.equal(
      typedSchema.safeParse({
        ...validCashAccount,
        type: "INVESTMENT",
        institutionId: BANK.id,
      }).success,
      true
    )
  })

  it("accepts a digital wallet account with no number", () => {
    assert.equal(
      typedSchema.safeParse({
        ...validCashAccount,
        type: "SAVINGS",
        institutionId: WALLET.id,
      }).success,
      true
    )
  })

  it("keeps the number required for bank checking and savings", () => {
    for (const type of ["CHECKING", "SAVINGS"] as const) {
      assert.equal(
        typedSchema.safeParse({
          ...validCashAccount,
          type,
          institutionId: BANK.id,
        }).success,
        false
      )
    }
  })

  it("rejects a short reference and names it as reference", () => {
    const parsed = typedSchema.safeParse({
      ...validCashAccount,
      type: "INVESTMENT",
      institutionId: BROKER.id,
      accountNumber: "12",
    })

    assert.equal(parsed.success, false)
    if (!parsed.success) {
      assert.equal(
        parsed.error.issues[0]?.message,
        "Referencia: 4 a 34 dígitos"
      )
    }
  })
})
