import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  agentProposalHref,
  findAgentActionById,
} from "./agent-notification-action.ts"
import type { AgentActionLike } from "../../types/agent-chat.types"

const ACTION_ID = "00000000-0000-4000-8000-000000000010"

function action(id: string): AgentActionLike {
  return {
    id,
    actionType: "finance_budget_update_limit",
    policy: "CONFIRM_REQUIRED",
    status: "PENDING",
    payload: {},
  }
}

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

describe("findAgentActionById", () => {
  it("devuelve la propuesta pedida", () => {
    const found = findAgentActionById(
      [action("otra"), action(ACTION_ID)],
      ACTION_ID
    )

    assert.equal(found?.id, ACTION_ID)
  })

  it("devuelve null cuando la lista no la trae", () => {
    assert.equal(findAgentActionById([action("otra")], ACTION_ID), null)
  })

  it("devuelve null sin id o sin lista", () => {
    assert.equal(findAgentActionById([action(ACTION_ID)], null), null)
    assert.equal(findAgentActionById(null, ACTION_ID), null)
  })
})
