import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { ApiError } from "@/src/config/api-client.utils.ts"
import { describeAgentChatError } from "./agent-chat-errors.ts"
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
})
