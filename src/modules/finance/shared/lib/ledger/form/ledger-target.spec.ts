import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { CATALOG_NONE } from "@/src/modules/finance/shared/constants/catalog"
import {
  buildLedgerTargetOptions,
  encodeLedgerTarget,
  splitLedgerTarget,
} from "./ledger-target.ts"

describe("splitLedgerTarget", () => {
  it("devuelve la cuenta o la tarjeta codificada", () => {
    assert.deepEqual(
      splitLedgerTarget(encodeLedgerTarget("account", "acc-1")),
      { accountId: "acc-1" }
    )
    assert.deepEqual(splitLedgerTarget(encodeLedgerTarget("card", "card-1")), {
      cardId: "card-1",
    })
  })

  it("ignora el valor vacío del selector y el destino ausente", () => {
    assert.deepEqual(splitLedgerTarget(undefined), {})
    assert.deepEqual(splitLedgerTarget(CATALOG_NONE), {})
    assert.deepEqual(splitLedgerTarget("   "), {})
  })

  it("ignora una cuenta o tarjeta sin id", () => {
    assert.deepEqual(splitLedgerTarget("account:"), {})
    assert.deepEqual(splitLedgerTarget("card:"), {})
  })

  it("ignora un destino que no conoce", () => {
    assert.deepEqual(splitLedgerTarget("wallet:1"), {})
  })
})

describe("buildLedgerTargetOptions", () => {
  it("ofrece el vacío y después cuentas y tarjetas", () => {
    const options = buildLedgerTargetOptions(
      [{ id: "acc-1", name: "Ahorros" }],
      [{ id: "card-1", name: "Visa" }]
    )

    assert.deepEqual(
      options.map((option) => option.label),
      ["Elige cuenta o tarjeta", "Cuenta · Ahorros", "Tarjeta · Visa"]
    )
  })
})
