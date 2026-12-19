import assert from "node:assert/strict"
import { describe, it } from "node:test"
import {
  ApiError,
  isApiEnvelope,
  isTransientError,
  mapStatusToError,
  merchantIdFromConflict,
  parseRetryAfterHeader,
} from "@/src/config/api-client.utils"

describe("Retry-After", () => {
  it("lee la espera en segundos", () => {
    assert.equal(parseRetryAfterHeader("3"), 3_000)
    assert.equal(parseRetryAfterHeader("0"), 0)
  })

  it("lee la espera como fecha HTTP", () => {
    const now = Date.parse("2026-10-30T12:00:00.000Z")

    assert.equal(
      parseRetryAfterHeader("Fri, 30 Oct 2026 12:00:05 GMT", now),
      5_000
    )
    assert.equal(parseRetryAfterHeader("Fri, 30 Oct 2026 11:59:00 GMT", now), 0)
  })

  it("ignora una cabecera ausente o inválida", () => {
    assert.equal(parseRetryAfterHeader(null), undefined)
    assert.equal(parseRetryAfterHeader(""), undefined)
    assert.equal(parseRetryAfterHeader("later"), undefined)
  })
})

describe("mapStatusToError", () => {
  it("lleva los details del cuerpo al error", () => {
    const error = mapStatusToError(409, {
      message: "Ya hay un pago parecido importado por correo.",
      code: "CARD_PAYMENT_POSSIBLE_DUPLICATE",
      path: "/api/finance/card-payments",
      details: {
        matchedBy: "SIMILAR",
        candidate: { amount: "2500", currency: "DOP" },
      },
    })

    assert.equal(error.status, 409)
    assert.equal(error.code, "CARD_PAYMENT_POSSIBLE_DUPLICATE")
    assert.deepEqual(error.details, {
      matchedBy: "SIMILAR",
      candidate: { amount: "2500", currency: "DOP" },
    })
  })

  it("conserva el motivo del rechazo 422 anidado en details", () => {
    const error = mapStatusToError(422, {
      message: "El import sigue en revisión",
      details: {
        importId: "import-1",
        reason: "CARD_PAYMENT_SOURCE_ACCOUNT_AMBIGUOUS",
      },
    })

    assert.equal(error.status, 422)
    assert.equal(error.message, "El import sigue en revisión")
    assert.equal(error.reason, "CARD_PAYMENT_SOURCE_ACCOUNT_AMBIGUOUS")
  })

  it("conserva el motivo del rechazo 422 si llega en la raíz", () => {
    const error = mapStatusToError(422, {
      message: "El import sigue en revisión",
      reason: "CARD_PAYMENT_NOT_CONFIRMED",
    })

    assert.equal(error.reason, "CARD_PAYMENT_NOT_CONFIRMED")
  })

  it("conserva el comercio que ya tiene el nombre", () => {
    const error = mapStatusToError(409, {
      message: "Ese nombre ya existe",
      existingMerchantId: "merchant-1",
    })

    assert.equal(error.existingMerchantId, "merchant-1")
    assert.equal(error.details, null)
  })

  it("traduce el 401, el 403 y el 404 con su propio mensaje", () => {
    assert.equal(
      mapStatusToError(401, {}).message,
      "Sesión expirada, inicia sesión de nuevo"
    )
    assert.equal(
      mapStatusToError(403, {}).message,
      "No tienes permiso para esta acción"
    )
    assert.equal(mapStatusToError(404, {}).message, "El recurso no existe")
  })

  it("conserva la espera del 429", () => {
    const error = mapStatusToError(429, {}, "/finance/accounts", 3_000)

    assert.equal(error.status, 429)
    assert.equal(error.message, "Demasiadas solicitudes, espera un momento")
    assert.equal(error.retryAfterMs, 3_000)
  })

  it("avisa del servidor caído en el 5xx", () => {
    const error = mapStatusToError(503, { requestId: "req-9" })

    assert.equal(error.message, "Error del servidor, intenta más tarde")
    assert.equal(error.requestId, "req-9")
  })

  it("deja un mensaje genérico para el 4xx sin texto ni código", () => {
    const error = mapStatusToError(400, {}, "/finance/accounts")

    assert.equal(error.message, "Error en la solicitud")
    assert.equal(error.code, undefined)
    assert.equal(error.path, "/finance/accounts")
  })

  it("ignora un cuerpo con campos que no son texto", () => {
    const error = mapStatusToError(400, {
      message: 42 as unknown as string,
      requestId: null as unknown as string,
    })

    assert.equal(error.message, "Error en la solicitud")
    assert.equal(error.requestId, undefined)
  })
})

describe("isTransientError", () => {
  it("no reintenta un error que ya trae respuesta del API", () => {
    assert.equal(isTransientError(new ApiError(500, "boom")), false)
  })

  it("no reintenta una petición cancelada", () => {
    const cancelled = new Error("La petición se canceló")
    cancelled.name = "AbortError"

    assert.equal(isTransientError(cancelled), false)
  })

  it("reintenta un fallo de red", () => {
    assert.equal(isTransientError(new TypeError("Failed to fetch")), true)
  })
})

describe("merchantIdFromConflict", () => {
  it("lee el comercio que ya tiene el nombre", () => {
    assert.equal(
      merchantIdFromConflict(
        mapStatusToError(409, { existingMerchantId: "merchant-1" })
      ),
      "merchant-1"
    )
  })

  it("no inventa un comercio en otro error", () => {
    assert.equal(merchantIdFromConflict(new Error("boom")), null)
  })

  it("devuelve null cuando el conflicto no nombra un comercio", () => {
    assert.equal(merchantIdFromConflict(new ApiError(409, "Ya existe")), null)
  })
})

describe("isApiEnvelope", () => {
  it("reconoce el cuerpo con data", () => {
    assert.equal(isApiEnvelope({ data: { accounts: [] } }), true)
  })

  it("descarta un cuerpo que no es un objeto con data", () => {
    assert.equal(isApiEnvelope(null), false)
    assert.equal(isApiEnvelope({ items: [] }), false)
    assert.equal(isApiEnvelope("texto"), false)
  })
})
