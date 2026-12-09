import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  actionState,
  budgetActionsFromAnswer,
  readAgentBudgetAction,
  stateFromActionOutcome,
} from "./agent-actions.ts"
import type { AgentActionLike } from "@/src/modules/intelligence/types/agent-chat.types.ts"

/** Payload exacto que publica `budget-chat.md` para la tarjeta «Aplicar». */
const ACTION: AgentActionLike = {
  id: "action-1",
  actionType: "finance_budget_update_limit",
  policy: "CONFIRM_REQUIRED",
  status: "PENDING",
  payload: {
    budgetId: "0f5a1b0c-3c9c-4c58-b0e6-9c4b1e2a7d10",
    categoryName: "Alimentación",
    currency: "DOP",
    spentAmount: "7605.00",
    currentLimit: "6500.00",
    proposedLimit: "8000.00",
    periodStart: "2026-12-01",
    periodEnd: "2026-12-31",
    reason: "Con 8000.00 quedarías en un 95 % y saldrías de la alerta.",
  },
}

describe("readAgentBudgetAction", () => {
  it("lee la propuesta del payload del contrato", () => {
    const view = readAgentBudgetAction(ACTION)

    assert.ok(view)
    assert.equal(view.categoryName, "Alimentación")
    assert.equal(view.currency, "DOP")
    assert.equal(view.spentAmount, "7605.00")
    assert.equal(view.currentLimit, "6500.00")
    assert.equal(view.proposedLimit, "8000.00")
    assert.equal(view.reason, ACTION.payload.reason)
    assert.equal(view.state, "pending")
  })

  it("no inventa la propuesta si el payload no trae los montos", () => {
    const view = readAgentBudgetAction({ ...ACTION, payload: {} })

    assert.ok(view)
    assert.equal(view.spentAmount, null)
    assert.equal(view.proposedLimit, null)
    assert.equal(view.categoryName, "Sin categoría")
  })

  it("ignora una acción que no cambia el tope de un presupuesto", () => {
    assert.equal(
      readAgentBudgetAction({
        ...ACTION,
        actionType: "finance_monthly_summary",
        payload: { month: "2026-12" },
      }),
      null
    )
    assert.equal(
      readAgentBudgetAction({ ...ACTION, payload: "no-es-un-objeto" }),
      null
    )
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
    assert.equal(
      actionState({
        ...ACTION,
        status: "PENDING",
        outcome: "ALREADY_EXECUTED",
      }),
      "applied"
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

  it("rechaza un resultado que no conoce", () => {
    assert.throws(
      () => stateFromActionOutcome("OTRO"),
      /Resultado de acción no manejado: OTRO/
    )
  })
})

describe("budgetActionsFromAnswer", () => {
  it("keeps only the budget proposals of the turn", () => {
    const views = budgetActionsFromAnswer([
      ACTION,
      {
        ...ACTION,
        id: "action-2",
        actionType: "finance_monthly_summary",
        payload: { month: "2026-12" },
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
