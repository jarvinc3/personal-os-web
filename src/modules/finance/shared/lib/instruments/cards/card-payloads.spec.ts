import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  buildCardBalanceBodies,
  buildCardBalanceBody,
  buildCreateCardBody,
  cardBalanceSaveMessage,
  nextUnusedCurrency,
} from "./card-payloads.ts"

const creditCard = {
  institutionId: "inst-1",
  name: "Visa Oro",
  type: "CREDIT" as const,
  lastFour: "1234",
}

describe("buildCreateCardBody", () => {
  it("sends the optional fields the form filled", () => {
    assert.deepEqual(
      buildCreateCardBody({
        ...creditCard,
        network: "VISA",
        statementClosingDay: "15",
        paymentDueDay: "5",
        color: " #ff0000 ",
      }),
      {
        ok: true,
        body: {
          institutionId: "inst-1",
          name: "Visa Oro",
          type: "CREDIT",
          lastFour: "1234",
          network: "VISA",
          statementClosingDay: 15,
          paymentDueDay: 5,
          color: "#ff0000",
        },
      }
    )
  })

  it("rejects a card without a name", () => {
    assert.deepEqual(buildCreateCardBody({ ...creditCard, name: "  " }), {
      ok: false,
      error: "Nombre obligatorio",
    })
  })

  it("rejects a card without an institution", () => {
    assert.deepEqual(
      buildCreateCardBody({ ...creditCard, institutionId: "" }),
      {
        ok: false,
        error: "La tarjeta necesita una institución",
      }
    )
  })

  it("clears the color on update when the form left it empty", () => {
    const built = buildCreateCardBody(creditCard, { isUpdate: true })
    assert.equal(built.ok, true)
    if (!built.ok) {
      return
    }
    assert.equal(built.body.color, null)
  })
})

describe("buildCardBalanceBody", () => {
  it("rejects an empty currency", () => {
    assert.deepEqual(buildCardBalanceBody({ currency: "  ", balance: "100" }), {
      ok: false,
      error: "Moneda obligatoria",
    })
  })

  it("rejects a credit limit that is not a number", () => {
    assert.deepEqual(
      buildCardBalanceBody(
        { currency: "DOP", balance: "100", creditLimit: "mucho" },
        { requireCreditLimit: true }
      ),
      { ok: false, error: "Límite inválido" }
    )
  })

  it("keeps the balance without a credit limit when the card is debit", () => {
    assert.deepEqual(
      buildCardBalanceBody({ currency: "dop", balance: "1,200.50" }),
      { ok: true, body: { currency: "DOP", balance: 1200.5 } }
    )
  })
})

describe("buildCardBalanceBodies", () => {
  it("skips the rows the user left empty", () => {
    assert.deepEqual(
      buildCardBalanceBodies([
        { currency: "DOP", balance: "  ", creditLimit: "" },
        { currency: "USD", balance: "10" },
      ]),
      { ok: true, body: [{ currency: "USD", balance: 10 }] }
    )
  })

  it("rejects the same currency twice", () => {
    assert.deepEqual(
      buildCardBalanceBodies([
        { currency: "DOP", balance: "10" },
        { currency: "dop", balance: "20" },
      ]),
      { ok: false, error: "Cada moneda solo puede usarse una vez" }
    )
  })
})

describe("nextUnusedCurrency", () => {
  it("takes the preferred currency when it is free", () => {
    assert.equal(nextUnusedCurrency(["DOP"], "usd"), "USD")
  })

  it("walks the tracked currencies before the quick ones", () => {
    assert.equal(nextUnusedCurrency(["DOP", "USD"], "USD", ["eur"]), "EUR")
  })

  it("falls back to USD when every candidate is already used", () => {
    assert.equal(
      nextUnusedCurrency(["USD", "EUR"], "USD", ["EUR", "  "]),
      "USD"
    )
  })
})

describe("cardBalanceSaveMessage", () => {
  it("reports an updated balance", () => {
    assert.deepEqual(
      cardBalanceSaveMessage({
        created: false,
        total: 2,
        failedCurrencies: [],
      }),
      { kind: "success", text1: "Saldo actualizado" }
    )
  })

  it("names the currencies that failed on an update", () => {
    assert.deepEqual(
      cardBalanceSaveMessage({
        created: false,
        total: 2,
        failedCurrencies: ["USD"],
      }),
      {
        kind: "error",
        text1: "Algunos saldos no se guardaron",
        text2: "USD",
      }
    )
  })

  it("separates a new card from the balances that failed", () => {
    assert.deepEqual(
      cardBalanceSaveMessage({
        created: true,
        total: 3,
        failedCurrencies: ["USD", "EUR"],
      }),
      {
        kind: "error",
        text1: "Tarjeta creada, pero algunos saldos no se guardaron",
        text2: "USD · EUR",
      }
    )
  })

  it("says the whole set failed when every balance failed", () => {
    assert.deepEqual(
      cardBalanceSaveMessage({
        created: true,
        total: 1,
        failedCurrencies: ["USD"],
      }),
      {
        kind: "error",
        text1: "Tarjeta creada, pero no se guardaron los saldos",
        text2: "USD",
      }
    )
    assert.deepEqual(
      cardBalanceSaveMessage({
        created: false,
        total: 1,
        failedCurrencies: ["DOP"],
      }),
      {
        kind: "error",
        text1: "No se pudieron guardar los saldos",
        text2: "DOP",
      }
    )
  })
})
