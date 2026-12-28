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

  it("traduce los conflictos de meta dedicada", () => {
    assert.equal(
      translateFinanceError(
        400,
        "Dedicated account type not allowed",
        "DEDICATED_ACCOUNT_TYPE_NOT_ALLOWED"
      ),
      "Solo puedes dedicar una cuenta de inversión o de ahorros."
    )
    assert.equal(
      translateFinanceError(
        409,
        "Account has dedicated goal",
        "ACCOUNT_HAS_DEDICATED_GOAL"
      ),
      "Esta cuenta ya tiene una meta dedicada."
    )
    assert.equal(
      translateFinanceError(
        409,
        "Account has earmark goals",
        "ACCOUNT_HAS_EARMARK_GOALS"
      ),
      "Esta cuenta ya tiene metas de ahorro. Elimínalas antes de dedicarla."
    )
    assert.equal(
      translateFinanceError(
        409,
        "Goal mode not changeable",
        "GOAL_MODE_NOT_CHANGEABLE"
      ),
      "El modo de una meta no se cambia. Elimínala y crea una nueva."
    )
    assert.equal(
      translateFinanceError(
        409,
        "Goal dedicated uses account balance",
        "GOAL_DEDICATED_USES_ACCOUNT_BALANCE"
      ),
      "Esta meta sigue el saldo de la cuenta. Mueve el dinero con una transferencia."
    )
  })

  it("traduce los rechazos del ajuste de inversión", () => {
    assert.equal(
      translateFinanceError(
        400,
        "Solo una cuenta de inversión puede marcar el ajuste como rendimiento o pérdida.",
        "ADJUSTMENT_RETURN_NOT_ALLOWED"
      ),
      "Solo una cuenta de inversión puede marcar el ajuste como rendimiento o pérdida."
    )
    assert.equal(
      translateFinanceError(
        400,
        "El rendimiento requiere un saldo mayor y la pérdida un saldo menor.",
        "ADJUSTMENT_RETURN_SIGN_MISMATCH"
      ),
      "El rendimiento requiere un saldo mayor y la pérdida un saldo menor."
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
