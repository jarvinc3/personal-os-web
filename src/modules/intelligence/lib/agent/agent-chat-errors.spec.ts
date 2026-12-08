import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { ApiError } from "@/src/config/api-client.utils.ts"
import {
  agentChatErrorLogLine,
  describeAgentChatError,
} from "./agent-chat-errors.ts"
import { AgentStreamError } from "./agent-chat-stream.ts"

describe("describeAgentChatError", () => {
  it("explains a stream that ended without done", () => {
    const info = describeAgentChatError(
      new AgentStreamError("cortado", {
        code: "STREAM_INCOMPLETE",
        retryable: true,
      })
    )

    assert.equal(info.code, "STREAM_INCOMPLETE")
    assert.equal(info.title, "La respuesta se cortó")
    assert.equal(info.isRetryable, true)
  })

  it("maps the provider and rate-limit statuses", () => {
    const timeout = describeAgentChatError(new ApiError(408, "tarde"))
    const credits = describeAgentChatError(new ApiError(402, "sin saldo"))
    const rate = describeAgentChatError(new ApiError(429, "muchas"))
    const provider = describeAgentChatError(
      new ApiError(503, "no disponible", "PROVIDER_COOLDOWN")
    )

    assert.equal(timeout.isRetryable, true)
    assert.equal(credits.title, "El agente no tiene saldo")
    assert.equal(rate.code, "429")
    assert.equal(provider.code, "PROVIDER_COOLDOWN")
  })

  it("treats an expired session as final", () => {
    const info = describeAgentChatError(new ApiError(401, "expiró"))

    assert.equal(info.isRetryable, false)
  })

  it("explains a network failure without showing the exception", () => {
    const info = describeAgentChatError(new TypeError("Failed to fetch"))

    assert.equal(info.code, "NETWORK_ERROR")
    assert.equal(info.title, "No hay conexión")
  })

  it("keeps the error event code when the provider fails", () => {
    const info = describeAgentChatError(
      new AgentStreamError("proveedor", {
        code: "INSUFFICIENT_CREDITS",
        retryable: true,
      })
    )

    assert.equal(info.code, "INSUFFICIENT_CREDITS")
    assert.equal(info.isRetryable, true)
  })

  it("muestra el mensaje del back y decide el reintento por código", () => {
    const timedOut = describeAgentChatError(
      new AgentStreamError(
        "La respuesta tardó demasiado. Tu mensaje quedó guardado: vuelve a intentarlo.",
        { code: "TURN_TIMEOUT", retryable: true }
      )
    )
    const unavailable = describeAgentChatError(
      new AgentStreamError(
        "El agente no está disponible en este momento. Inténtalo de nuevo en unos minutos.",
        { code: "PROVIDER_UNAVAILABLE", retryable: true }
      )
    )
    const missing = describeAgentChatError(
      new AgentStreamError("Esta conversación ya no está disponible.", {
        code: "CONVERSATION_NOT_FOUND",
        retryable: true,
      })
    )
    const invalid = describeAgentChatError(
      new AgentStreamError(
        "No se pudo enviar el mensaje. Revísalo y vuelve a intentarlo.",
        {
          code: "INVALID_REQUEST",
          retryable: true,
        }
      )
    )
    const internal = describeAgentChatError(
      new AgentStreamError(
        "No se pudo completar la respuesta. Inténtalo de nuevo.",
        { code: "INTERNAL", retryable: true }
      )
    )

    assert.equal(timedOut.code, "TURN_TIMEOUT")
    assert.equal(timedOut.title, "El agente tardó demasiado")
    assert.equal(timedOut.isRetryable, true)
    assert.equal(
      timedOut.message,
      "La respuesta tardó demasiado. Tu mensaje quedó guardado: vuelve a intentarlo."
    )
    assert.equal(unavailable.title, "El agente no está disponible")
    assert.equal(unavailable.isRetryable, true)
    assert.equal(missing.isRetryable, false)
    assert.equal(invalid.isRetryable, false)
    assert.equal(internal.isRetryable, true)
  })

  it("cae en un mensaje propio si el evento llega sin texto", () => {
    const errorInfo = describeAgentChatError(
      new AgentStreamError("   ", { code: "INTERNAL", retryable: true })
    )

    assert.ok(errorInfo.message.length > 0)
    assert.equal(errorInfo.code, "INTERNAL")
  })

  it("usa el estado como código cuando la respuesta no trae uno", () => {
    const unavailable = describeAgentChatError(new ApiError(503, "sin código"))
    const broken = describeAgentChatError(new ApiError(502, "puerta de enlace"))

    assert.equal(unavailable.code, "503")
    assert.equal(unavailable.title, "El agente no está disponible")
    assert.equal(unavailable.isRetryable, true)
    assert.equal(broken.code, "502")
    assert.equal(broken.title, "El agente falló")
  })

  it("cuenta un corte con código desconocido como interrupción reintentable", () => {
    const errorInfo = describeAgentChatError(
      new AgentStreamError("", { code: "SIN_MAPA", retryable: false })
    )

    assert.equal(errorInfo.code, "SIN_MAPA")
    assert.equal(errorInfo.title, "El agente no pudo responder")
    assert.equal(errorInfo.isRetryable, true)
  })

  it("conserva el estado de una respuesta de cliente mal formada", () => {
    const errorInfo = describeAgentChatError(
      new ApiError(400, "petición inválida")
    )

    assert.equal(errorInfo.code, "400")
    assert.equal(errorInfo.title, "No se pudo enviar el mensaje")
    assert.equal(errorInfo.message, "petición inválida")
  })

  it("no muestra el texto de un error inesperado", () => {
    const errorInfo = describeAgentChatError(new Error("detalle interno"))

    assert.equal(errorInfo.code, "Error")
    assert.equal(errorInfo.title, "No se pudo completar la respuesta")
    assert.equal(errorInfo.isRetryable, true)
    assert.doesNotMatch(errorInfo.message, /detalle interno/)
  })

  it("responde con un mensaje propio cuando el error no es un objeto", () => {
    const errorInfo = describeAgentChatError("algo raro")

    assert.equal(errorInfo.code, "UNKNOWN")
    assert.equal(errorInfo.isRetryable, true)
  })
})

describe("agentChatErrorLogLine", () => {
  it("registra el código real de cada familia de error", () => {
    assert.equal(
      agentChatErrorLogLine(
        new AgentStreamError("cortado", {
          code: "STREAM_INCOMPLETE",
          retryable: true,
        })
      ),
      "agent-chat STREAM_INCOMPLETE"
    )
    assert.equal(
      agentChatErrorLogLine(new ApiError(502, "caído", "UPSTREAM")),
      "agent-chat HTTP 502 UPSTREAM"
    )
    assert.equal(
      agentChatErrorLogLine(new ApiError(502, "caído")),
      "agent-chat HTTP 502 ERROR"
    )
    assert.equal(
      agentChatErrorLogLine(new TypeError("sin red")),
      "agent-chat TypeError"
    )
    assert.equal(agentChatErrorLogLine(42), "agent-chat UNKNOWN")
  })

  it("nombra el error genérico cuando llega sin nombre", () => {
    const errorWithoutName = new Error("x")
    errorWithoutName.name = ""

    assert.equal(describeAgentChatError(errorWithoutName).code, "UNKNOWN")
    assert.equal(agentChatErrorLogLine(errorWithoutName), "agent-chat Error")
  })
})

describe("límite diario de mensajes", () => {
  it("explica el 429 del límite con su propio texto y sin reintento", () => {
    const info = describeAgentChatError(
      new ApiError(429, "Alcanzaste el límite", "AI_CHAT_DAILY_LIMIT_REACHED")
    )

    assert.equal(info.code, "AI_CHAT_DAILY_LIMIT_REACHED")
    assert.equal(info.title, "Llegaste al límite de hoy")
    assert.match(info.message, /mañana/i)
    assert.equal(info.isRetryable, false)
  })

  it("usa el mismo texto cuando el código llega en el evento del stream", () => {
    const info = describeAgentChatError(
      new AgentStreamError("límite", {
        code: "AI_CHAT_DAILY_LIMIT_REACHED",
        retryable: false,
      })
    )

    assert.equal(info.code, "AI_CHAT_DAILY_LIMIT_REACHED")
    assert.equal(info.title, "Llegaste al límite de hoy")
    assert.equal(info.isRetryable, false)
  })

  it("deja el 429 genérico del proveedor como una espera corta", () => {
    const info = describeAgentChatError(new ApiError(429, "muchas"))

    assert.equal(info.title, "Demasiadas solicitudes")
    assert.equal(info.isRetryable, true)
  })
})
