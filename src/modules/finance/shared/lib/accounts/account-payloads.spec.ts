import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { buildCreateAccountBody } from "./account-payloads.ts"

const BASE = {
  name: "Ahorro",
  type: "SAVINGS" as const,
  institutionId: "inst-1",
  accountNumber: "1234567890",
}

describe("buildCreateAccountBody", () => {
  it("arma el cuerpo con el nombre, el tipo, la institución y la cuenta", () => {
    assert.deepEqual(buildCreateAccountBody(BASE), {
      ok: true,
      body: {
        name: "Ahorro",
        type: "SAVINGS",
        institutionId: "inst-1",
        accountNumber: "1234567890",
      },
    })
  })

  it("exige un nombre", () => {
    assert.deepEqual(buildCreateAccountBody({ ...BASE, name: "   " }), {
      ok: false,
      error: "Nombre obligatorio",
    })
  })

  it("exige un número de cuenta de 4 a 34 dígitos", () => {
    assert.deepEqual(
      buildCreateAccountBody({ ...BASE, accountNumber: "123" }),
      {
        ok: false,
        error: "Número de cuenta: 4 a 34 dígitos",
      }
    )
  })

  it("guarda solo los últimos cuatro de un alta", () => {
    assert.deepEqual(
      buildCreateAccountBody(
        { ...BASE, accountNumber: "1234" },
        { lastFourOnly: true }
      ),
      {
        ok: true,
        body: {
          name: "Ahorro",
          type: "SAVINGS",
          institutionId: "inst-1",
          accountNumberLast4: "1234",
        },
      }
    )
  })
  it("marca la cuenta como predeterminada de su institución", () => {
    assert.deepEqual(
      buildCreateAccountBody({ ...BASE, isDefaultForInstitution: true }),
      {
        ok: true,
        body: {
          name: "Ahorro",
          type: "SAVINGS",
          institutionId: "inst-1",
          accountNumber: "1234567890",
          isDefaultForInstitution: true,
        },
      }
    )
  })

  it("crea una cuenta de inversión sin número", () => {
    assert.deepEqual(
      buildCreateAccountBody(
        {
          name: "Fondo Alcanza",
          type: "INVESTMENT",
          institutionId: "inst-broker",
        },
        { institutionType: "broker" }
      ),
      {
        ok: true,
        body: {
          name: "Fondo Alcanza",
          type: "INVESTMENT",
          institutionId: "inst-broker",
        },
      }
    )
  })

  it("crea una cuenta de billetera digital sin número", () => {
    assert.deepEqual(
      buildCreateAccountBody(
        {
          name: "Billetera",
          type: "SAVINGS",
          institutionId: "inst-wallet",
        },
        { institutionType: "digital_wallet" }
      ),
      {
        ok: true,
        body: {
          name: "Billetera",
          type: "SAVINGS",
          institutionId: "inst-wallet",
        },
      }
    )
  })

  it("sigue exigiendo número a corriente y ahorros de banco", () => {
    for (const type of ["CHECKING", "SAVINGS"] as const) {
      const result = buildCreateAccountBody(
        { name: "Nómina", type, institutionId: "inst-bank" },
        { institutionType: "bank" }
      )
      assert.equal(result.ok, false)
    }
  })

  it("nombra como referencia el número corto de una inversión", () => {
    assert.deepEqual(
      buildCreateAccountBody(
        {
          name: "Fondo",
          type: "INVESTMENT",
          institutionId: "inst-broker",
          accountNumber: "12",
        },
        { institutionType: "broker" }
      ),
      { ok: false, error: "Referencia: 4 a 34 dígitos" }
    )
  })
})
