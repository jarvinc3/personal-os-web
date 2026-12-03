import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  actionState,
  budgetActionsFromAnswer,
  readAgentBudgetAction,
  stateFromActionOutcome,
} from "./agent-actions.ts"
import type { AgentActionLike } from "@/src/modules/intelligence/types/agent-chat.types.ts"

const ACTION: AgentActionLike = {
  id: "action-1",
  actionType: "finance_budget_update_limit",
  policy: "CONFIRM_REQUIRED",
  status: "PENDING",
  payload: {
    budgetId: "budget-1",
    categoryName: "Alimentación",
    currency: "DOP",
    spentAmount: "5850.00",
    currentLimit: "5000.00",
    proposedLimit: "6500.00",
    reason: "Con 6,500 quedaría en un 90%.",
    periodLabel: "Noviembre 2026 · En curso",
    conversationId: "conversation-1",
  },
}

describe("readAgentBudgetAction", () => {
  it("reads the budget proposal from the turn payload", () => {
    const view = readAgentBudgetAction(ACTION)

    assert.ok(view)
    assert.equal(view.categoryName, "Alimentación")
    assert.equal(view.spentAmount, "5850.00")
    assert.equal(view.currentLimit, "5000.00")
    assert.equal(view.proposedLimit, "6500.00")
    assert.equal(view.conversationId, "conversation-1")
    assert.equal(view.state, "pending")
  })

  it("accepts the snake_case names of an older payload", () => {
    const view = readAgentBudgetAction({
      ...ACTION,
      payload: {
        budget_id: "budget-1",
        category_name: "Transporte",
        spent_amount: 2120,
        current_limit: "4000.00",
        new_limit: "4500.00",
        currency_code: "DOP",
      },
    })

    assert.ok(view)
    assert.equal(view.categoryName, "Transporte")
    assert.equal(view.spentAmount, 2120)
    assert.equal(view.proposedLimit, "4500.00")
  })

  it("ignores an action that is not about a budget", () => {
    const view = readAgentBudgetAction({
      ...ACTION,
      actionType: "finance_summary_read",
      payload: { month: "2026-11" },
    })

    assert.equal(view, null)
  })
})

describe("actionState", () => {
  it("reads the executed, cancelled and running states", () => {
    assert.equal(
      actionState({ ...ACTION, status: "SUCCESS", outcome: "EXECUTED" }),
      "applied"
    )
    assert.equal(
      actionState({
        ...ACTION,
        status: "PENDING",
        outcome: "ALREADY_CLAIMED",
      }),
      "claimed"
    )
    assert.equal(
      actionState({ ...ACTION, status: "CANCELLED", outcome: "CANCELLED" }),
      "cancelled"
    )
    assert.equal(
      actionState({ ...ACTION, status: "FAILED", outcome: "FAILED" }),
      "failed"
    )
    assert.equal(
      actionState({ ...ACTION, policy: "FORBIDDEN", outcome: "FORBIDDEN" }),
      "forbidden"
    )
  })
})

describe("stateFromActionOutcome", () => {
  it("reads each result of confirm and cancel", () => {
    assert.equal(stateFromActionOutcome("EXECUTED"), "applied")
    assert.equal(stateFromActionOutcome("ALREADY_EXECUTED"), "applied")
    assert.equal(stateFromActionOutcome("ALREADY_CLAIMED"), "claimed")
    assert.equal(stateFromActionOutcome("CANCELLED"), "cancelled")
    assert.equal(stateFromActionOutcome("FAILED"), "failed")
    assert.equal(stateFromActionOutcome("FORBIDDEN"), "forbidden")
    assert.equal(stateFromActionOutcome("PENDING_CONFIRMATION"), "pending")
  })
})

describe("budgetActionsFromAnswer", () => {
  it("keeps only the budget proposals of the turn", () => {
    const views = budgetActionsFromAnswer([
      ACTION,
      {
        ...ACTION,
        id: "action-2",
        actionType: "finance_summary_read",
        payload: { month: "2026-11" },
      },
    ])

    assert.equal(views.length, 1)
    assert.equal(views[0].actionId, "action-1")
  })

  it("returns an empty list when the turn carries no actions", () => {
    assert.deepEqual(budgetActionsFromAnswer(undefined), [])
    assert.deepEqual(budgetActionsFromAnswer([]), [])
  })
})
