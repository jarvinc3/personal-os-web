import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { ERROR_MESSAGES } from "@/src/shared/lib/feedback/error-messages"

import { translateFinanceError } from "./finance-error-messages.ts"

describe("translateFinanceError", () => {
  it("responde con el mensaje de servidor desde el 500", () => {
    assert.equal(translateFinanceError(500, "boom"), ERROR_MESSAGES.server)
    assert.equal(
      translateFinanceError(503, "sin servicio"),
      ERROR_MESSAGES.server
    )
  })

  it("prefiere el texto del código estable que manda el API", () => {
    assert.equal(
      translateFinanceError(409, "Transaction is locked", "TRANSACTION_LOCKED"),
      "Este movimiento está completado. Márcalo como pendiente para editarlo."
    )
  })

  it("traduce el mensaje del API cuando no hay código conocido", () => {
    assert.equal(
      translateFinanceError(404, "Card not found", "OTRO_CODIGO"),
      "No encontramos la tarjeta."
    )
  })

  it("avisa del módulo apagado", () => {
    assert.equal(
      translateFinanceError(403, "El módulo finance está desactivado"),
      "Finanzas está desactivado. Actívalo para usar esta función."
    )
  })

  it("cae en el mensaje genérico cuando no reconoce ninguno", () => {
    assert.equal(
      translateFinanceError(400, "algo raro"),
      ERROR_MESSAGES.request
    )
  })
})
