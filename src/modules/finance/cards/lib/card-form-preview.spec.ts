import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { CATALOG_NONE } from "@/src/modules/finance/shared/constants/catalog"
import type { FinanceInstitution } from "@/src/modules/finance/shared/types/entities.types"
import { buildCardFormPreview } from "./card-form-preview.ts"

const institution = {
  id: "institution-1",
  name: "Banco Uno",
  logoUrl: "https://example.com/logo.png",
} as FinanceInstitution

const baseInput = {
  card: null,
  institution,
  accountId: "account-1",
  name: "Visa principal",
  network: "VISA",
  lastFour: "1234",
  color: "#112233",
  defaultCurrency: "USD",
}

describe("buildCardFormPreview", () => {
  it("paints the available credit of a credit card from limit and debt", () => {
    const preview = buildCardFormPreview({
      ...baseInput,
      type: "CREDIT",
      balances: [
        { currency: "DOP", balance: "250.00", creditLimit: "1000.00" },
      ],
    })

    assert.equal(preview.card.name, "Visa principal")
    assert.equal(preview.card.institutionName, "Banco Uno")
    assert.equal(preview.card.type, "CREDIT")
    assert.deepEqual(preview.balances, [
      {
        id: "preview",
        currency: "DOP",
        balance: "750",
        availableCredit: "750",
        creditLimit: "1000",
      },
    ])
  })

  it("never paints a negative available credit", () => {
    const preview = buildCardFormPreview({
      ...baseInput,
      type: "CREDIT",
      balances: [
        { currency: "USD", balance: "1200.00", creditLimit: "1000.00" },
      ],
    })

    assert.equal(preview.balances[0]?.availableCredit, "0")
  })

  it("paints the balance of a debit card without available credit", () => {
    const preview = buildCardFormPreview({
      ...baseInput,
      type: "DEBIT",
      balances: [{ currency: "USD", balance: "300.00", creditLimit: "" }],
    })

    assert.equal(preview.card.type, "DEBIT")
    assert.deepEqual(preview.balances, [
      {
        id: "preview",
        currency: "USD",
        balance: "300",
        availableCredit: null,
        creditLimit: null,
      },
    ])
  })

  it("falls back to the default currency and the untitled card label", () => {
    const preview = buildCardFormPreview({
      ...baseInput,
      name: "   ",
      color: "",
      accountId: CATALOG_NONE,
      institution: null,
      type: "CREDIT",
      balances: [{ currency: "", balance: "", creditLimit: "" }],
    })

    assert.equal(preview.card.name, "Nueva tarjeta")
    assert.equal(preview.card.color, null)
    assert.equal(preview.card.accountId, null)
    assert.equal(preview.card.institutionId, "")
    assert.equal(preview.balances[0]?.currency, "USD")
  })

  it("paints no balance when the form has no currency rows", () => {
    const preview = buildCardFormPreview({
      ...baseInput,
      type: "CREDIT",
      balances: [],
    })

    assert.deepEqual(preview.balances, [])
  })

  it("drops a network the catalog does not know", () => {
    const preview = buildCardFormPreview({
      ...baseInput,
      network: "OTRA",
      type: "DEBIT",
      balances: [],
    })

    assert.equal(preview.card.network, null)
  })
})

describe("buildCardFormPreview con datos incompletos", () => {
  it("una tarjeta de debito sin monto legible queda en cero", () => {
    const preview = buildCardFormPreview({
      ...baseInput,
      type: "DEBIT",
      balances: [{ currency: "DOP", balance: "", creditLimit: "" }],
    })

    assert.equal(preview.balances[0]?.balance, "0")
    assert.equal(preview.balances[0]?.availableCredit, null)
  })

  it("sin tarjeta previa ni ultimos digitos usa la tarjeta de reserva", () => {
    const preview = buildCardFormPreview({
      ...baseInput,
      card: null,
      lastFour: "",
      type: "CREDIT",
      balances: [],
    })

    assert.equal(preview.card.id, "preview")
    assert.equal(preview.card.lastFour, null)
  })
})
