import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { ApiError } from "@/src/config/api-client.utils"
import {
  agentProposalHref,
  isMissingAgentAction,
} from "./agent-notification-action.ts"

const ACTION_ID = "00000000-0000-4000-8000-000000000010"

describe("agentProposalHref", () => {
  it("abre el overlay en la ruta actual con la propuesta", () => {
    assert.equal(
      agentProposalHref({ pathname: "/notifications", actionId: ACTION_ID }),
      `/notifications?sheet=agent-chat&action=${ACTION_ID}`
    )
  })

  it("codifica el id para que quepa en la URL", () => {
    const href = agentProposalHref({
      pathname: "/settings/ai",
      actionId: "a b&c",
    })

    assert.equal(href, "/settings/ai?sheet=agent-chat&action=a+b%26c")
  })
})

describe("isMissingAgentAction", () => {
  it("reconoce el 404 del back", () => {
    assert.equal(
      isMissingAgentAction(
        new ApiError(
          404,
          "Acción no encontrada",
          undefined,
          undefined,
          "/api/intelligence/actions/x"
        )
      ),
      true
    )
  })

  it("no confunde otros fallos con una propuesta ausente", () => {
    assert.equal(
      isMissingAgentAction(
        new ApiError(
          500,
          "boom",
          undefined,
          undefined,
          "/api/intelligence/actions/x"
        )
      ),
      false
    )
    assert.equal(isMissingAgentAction(new Error("network")), false)
  })
})
