import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  actionState,
  budgetActionsFromAnswer,
  readAgentActionSource,
  readAgentBudgetAction,
  stateFromActionOutcome,
} from "./agent-actions.ts"
import type { AgentActionLike } from "@/src/modules/intelligence/types/agent-chat.types.ts"
import { formatDateTime } from "@/src/shared/lib/format/date-format.ts"

const ES = "es-DO"

/** Referencia mínima que publica el back para un correo de origen. */
const SOURCE = {
  subject: "Cargo en tu tarjeta",
  sender: "alertas@banco.test",
  receivedAt: "2026-12-02T13:00:00.000Z",
  link: "https://web.test/intelligence?sheet=intelligence-message&sheetId=email-1",
}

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

  it("conserva la fuente del correo y la deja nula cuando no hay", () => {
    const withSource = readAgentBudgetAction({ ...ACTION, source: SOURCE })
    const withoutSource = readAgentBudgetAction(ACTION)

    assert.ok(withSource)
    assert.deepEqual(withSource.source, SOURCE)
    assert.ok(withoutSource)
    assert.equal(withoutSource.source, null)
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

describe("readAgentActionSource", () => {
  it("no pinta nada cuando la propuesta no viene de un correo", () => {
    assert.equal(readAgentActionSource(undefined, ES), null)
    assert.equal(readAgentActionSource(null, ES), null)
  })

  it("avisa que el correo no está cuando los cuatro campos vienen vacíos", () => {
    assert.deepEqual(
      readAgentActionSource(
        { subject: null, sender: null, receivedAt: null, link: null },
        ES
      ),
      { kind: "unavailable" }
    )
  })

  it("avisa que el correo no está cuando falta el asunto o el enlace", () => {
    assert.deepEqual(readAgentActionSource({ ...SOURCE, subject: null }, ES), {
      kind: "unavailable",
    })
    assert.deepEqual(readAgentActionSource({ ...SOURCE, link: null }, ES), {
      kind: "unavailable",
    })
  })

  it("arma la fila con el asunto, el remitente y la fecha", () => {
    const view = readAgentActionSource(SOURCE, ES)
    const receivedAt = formatDateTime(SOURCE.receivedAt, ES)

    assert.deepEqual(view, {
      kind: "mail",
      subject: SOURCE.subject,
      detail: `${SOURCE.sender} · ${receivedAt}`,
      href: "/intelligence?sheet=intelligence-message&sheetId=email-1",
      label: `Correo: ${SOURCE.subject} · ${SOURCE.sender} · ${receivedAt}`,
    })
  })

  it("deja solo la fecha cuando el correo no trae remitente", () => {
    const view = readAgentActionSource({ ...SOURCE, sender: null }, ES)
    const receivedAt = formatDateTime(SOURCE.receivedAt, ES)

    assert.deepEqual(view, {
      kind: "mail",
      subject: SOURCE.subject,
      detail: receivedAt,
      href: "/intelligence?sheet=intelligence-message&sheetId=email-1",
      label: `Correo: ${SOURCE.subject} · ${receivedAt}`,
    })
  })

  it("acepta ya la ruta interna del correo", () => {
    const view = readAgentActionSource(
      { ...SOURCE, link: "/intelligence?sheet=intelligence-message&sheetId=x" },
      ES
    )

    assert.ok(view)
    assert.equal(view.kind, "mail")
    assert.equal(
      view.href,
      "/intelligence?sheet=intelligence-message&sheetId=x"
    )
  })

  it("no deja abrir un enlace que no sea una ruta de la web", () => {
    for (const link of [
      "javascript:alert(1)",
      "//otro-dominio.test/intelligence",
      "no-es-una-url",
    ]) {
      assert.deepEqual(readAgentActionSource({ ...SOURCE, link }, ES), {
        kind: "unavailable",
      })
    }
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
