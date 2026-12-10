import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  AGENT_ACTIVITY_NO_UNDO_REASON,
  agentActivityBlockedReason,
  agentActivityModelText,
  agentActivityState,
  agentActivityUndoState,
  resolveAgentActivitySectionState,
} from "@/src/modules/intelligence/lib/activity/agent-activity"
import { MODEL_NOT_RECORDED_LABEL } from "@/src/modules/intelligence/lib/shared/model-label"
import type { AgentActivityItem } from "@/src/modules/intelligence/types/agent-activity.types"

type ActivityItemOverrides = Partial<
  Pick<
    AgentActivityItem,
    | "status"
    | "outcome"
    | "undoable"
    | "undoBlockedReason"
    | "provider"
    | "model"
  >
>

function activityItem(
  overrides: ActivityItemOverrides = {}
): AgentActivityItem {
  return {
    id: "action-1",
    actionType: "finance_budget_update_limit",
    targetModule: "finance",
    title: "Tope de Comida 6,500 → 8,000",
    origin: "chat",
    status: "SUCCESS",
    outcome: "EXECUTED",
    createdAt: "2026-12-09T14:32:00.000Z",
    executedAt: null,
    undoable: true,
    undoBlockedCode: null,
    undoBlockedReason: null,
    ...overrides,
  }
}

describe("agentActivityState", () => {
  it("una acción deshecha se ve deshecha aunque se guardara como ejecutada", () => {
    assert.equal(
      agentActivityState(activityItem({ outcome: "UNDONE" })),
      "undone"
    )
  })

  it("traduce la fila guardada al estado que ve el dueño", () => {
    assert.equal(agentActivityState(activityItem()), "applied")
    assert.equal(
      agentActivityState(activityItem({ status: "FAILED", outcome: "FAILED" })),
      "failed"
    )
    assert.equal(
      agentActivityState(
        activityItem({ status: "CANCELLED", outcome: "CANCELLED" })
      ),
      "cancelled"
    )
    assert.equal(
      agentActivityState(activityItem({ status: "RUNNING" })),
      "running"
    )
    assert.equal(
      agentActivityState(
        activityItem({ status: "PENDING", outcome: "PENDING_CONFIRMATION" })
      ),
      "pending"
    )
  })
})

describe("agentActivityModelText", () => {
  it("nombra el modelo y el proveedor que registró el back", () => {
    assert.equal(
      agentActivityModelText(
        activityItem({ provider: "Groq", model: "qwen/qwen3.8-27b" })
      ),
      "Modelo: qwen/qwen3.8-27b · Groq"
    )
  })

  it("no inventa un modelo en una acción anterior al cambio", () => {
    assert.equal(
      agentActivityModelText(activityItem({ provider: null, model: null })),
      MODEL_NOT_RECORDED_LABEL
    )
  })
})

describe("agentActivityUndoState", () => {
  it("ofrece deshacer solo en una acción aplicada y deshacible", () => {
    assert.equal(agentActivityUndoState(activityItem()), "available")
    assert.equal(
      agentActivityUndoState(activityItem({ undoable: false })),
      "blocked"
    )
  })

  it("oculta deshacer cuando la acción no está aplicada", () => {
    assert.equal(
      agentActivityUndoState(
        activityItem({ status: "PENDING", outcome: "PENDING_CONFIRMATION" })
      ),
      "hidden"
    )
    assert.equal(
      agentActivityUndoState(activityItem({ outcome: "UNDONE" })),
      "hidden"
    )
    assert.equal(
      agentActivityUndoState(
        activityItem({ status: "FAILED", outcome: "FAILED" })
      ),
      "hidden"
    )
  })
})

describe("agentActivityBlockedReason", () => {
  it("usa el motivo en español que entrega el back", () => {
    assert.equal(
      agentActivityBlockedReason({
        undoBlockedReason: "El plazo para deshacer venció.",
      }),
      "El plazo para deshacer venció."
    )
  })

  it("no deja la fila muda cuando falta el motivo", () => {
    assert.equal(
      agentActivityBlockedReason({ undoBlockedReason: null }),
      AGENT_ACTIVITY_NO_UNDO_REASON
    )
    assert.equal(
      agentActivityBlockedReason({ undoBlockedReason: "   " }),
      AGENT_ACTIVITY_NO_UNDO_REASON
    )
  })
})

describe("resolveAgentActivitySectionState", () => {
  it("la primera tanda manda carga y fallo", () => {
    assert.equal(
      resolveAgentActivitySectionState({
        isPending: true,
        isError: true,
        itemCount: 0,
      }),
      "loading"
    )
    assert.equal(
      resolveAgentActivitySectionState({
        isPending: false,
        isError: true,
        itemCount: 0,
      }),
      "error"
    )
  })

  it("sin filas es vacío y con filas está lista", () => {
    assert.equal(
      resolveAgentActivitySectionState({
        isPending: false,
        isError: false,
        itemCount: 0,
      }),
      "empty"
    )
    assert.equal(
      resolveAgentActivitySectionState({
        isPending: false,
        isError: false,
        itemCount: 2,
      }),
      "ready"
    )
  })
})
