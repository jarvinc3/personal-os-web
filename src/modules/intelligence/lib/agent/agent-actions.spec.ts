import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  actionState,
  agentActionOffersKnowledgeExport,
  agentActionViews,
  agentPreviewIsIrreversible,
  readActionPreview,
  readAgentActionSource,
  readAgentActionView,
  readAgentBudgetAction,
  stateFromActionOutcome,
} from "./agent-actions.ts"
import type {
  AgentActionLike,
  AgentActionResult,
} from "@/src/modules/intelligence/types/agent-chat.types.ts"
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

/** Vista previa del back, fuera del contrato generado todavía. */
const PREVIEW = {
  summary: "Se borran 3 movimientos de la cuenta Ahorro",
  total: 3,
  examples: [
    { label: "Supermercado", detail: "DOP 1,200.00" },
    { label: "Transporte" },
  ],
  warnings: [
    "Esta acción no se puede deshacer, así que no habrá botón para revertirla.",
  ],
}

/** Propuesta destructiva del lote 5: la tarjeta pinta lo que va a afectar. */
const DELETE_ACTION: AgentActionLike = {
  id: "action-3",
  actionType: "ai_knowledge_delete",
  targetModule: "intelligence",
  policy: "CONFIRM_REQUIRED",
  status: "PENDING",
  payload: {},
  preview: PREVIEW,
}

describe("readAgentBudgetAction", () => {
  it("lee la propuesta del payload del contrato", () => {
    const view = readAgentBudgetAction(ACTION)

    assert.ok(view)
    assert.equal(view.kind, "budget")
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

  it("deja la propuesta pendiente cuando su vista previa cambió", () => {
    assert.equal(stateFromActionOutcome("PREVIEW_CHANGED"), "pending")
  })

  it("rechaza un resultado que no conoce", () => {
    assert.throws(
      () => stateFromActionOutcome("OTRO" as AgentActionResult["outcome"]),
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

describe("agentActionViews", () => {
  it("keeps the budget proposals and the ones with a preview", () => {
    const views = agentActionViews([
      ACTION,
      {
        ...ACTION,
        id: "action-2",
        actionType: "finance_monthly_summary",
        payload: { month: "2026-12" },
      },
      DELETE_ACTION,
    ])

    assert.deepEqual(
      views.map((view) => view.actionId),
      ["action-1", "action-3"]
    )
    assert.deepEqual(
      views.map((view) => view.kind),
      ["budget", "preview"]
    )
  })

  it("returns an empty list when the turn carries no actions", () => {
    assert.deepEqual(agentActionViews(undefined), [])
    assert.deepEqual(agentActionViews([]), [])
  })
})

describe("readAgentActionView", () => {
  it("pinta la propuesta destructiva con la vista previa del back", () => {
    const view = readAgentActionView(DELETE_ACTION)

    assert.ok(view)
    assert.equal(view.kind, "preview")
    assert.equal(view.actionId, DELETE_ACTION.id)
    assert.equal(view.targetModule, "intelligence")
    assert.equal(view.state, "pending")
    assert.deepEqual(view.preview, {
      summary: PREVIEW.summary,
      total: 3,
      examples: [
        { label: "Supermercado", detail: "DOP 1,200.00" },
        { label: "Transporte", detail: null },
      ],
      warnings: [
        "Esta acción no se puede deshacer, así que no habrá botón para revertirla.",
      ],
    })
  })

  it("no pinta tarjeta cuando la acción no trae vista previa", () => {
    assert.equal(readAgentActionView({ ...DELETE_ACTION, preview: null }), null)
    assert.equal(readAgentActionView({ ...DELETE_ACTION, preview: [] }), null)
  })

  it("avisa que las acciones irreversibles de planificación no se pueden deshacer", () => {
    for (const actionType of [
      "finance_loan_pay_installment",
      "finance_loan_prepay",
      "finance_receivable_payment_record",
    ]) {
      const view = readAgentActionView({
        ...DELETE_ACTION,
        actionType,
        targetModule: "finance",
        preview: null,
      })

      assert.ok(view, `falta la tarjeta de ${actionType}`)
      assert.equal(view.kind, "irreversible")
      assert.equal(view.targetModule, "finance")
      assert.equal(
        view.warning,
        "Esta acción no se puede deshacer, así que no habrá botón para revertirla."
      )
    }
  })

  it("no avisa irreversible en las acciones reversibles de metas", () => {
    for (const actionType of [
      "finance_savings_goal_create",
      "finance_savings_goal_update",
      "finance_savings_goal_allocate",
    ]) {
      assert.equal(
        readAgentActionView({
          ...DELETE_ACTION,
          actionType,
          targetModule: "finance",
          preview: null,
        }),
        null
      )
    }
  })
})

describe("readActionPreview", () => {
  it("lee la vista previa de una acción del contrato viejo", () => {
    assert.deepEqual(readActionPreview({ preview: PREVIEW })?.total, 3)
  })

  it("descarta un bloque al que le falta lo que se pinta", () => {
    assert.equal(
      readActionPreview({ preview: { total: 3, examples: [], warnings: [] } }),
      null
    )
    assert.equal(
      readActionPreview({
        preview: { summary: "Se borran 3", examples: [], warnings: [] },
      }),
      null
    )
    assert.equal(
      readActionPreview({ preview: { ...PREVIEW, examples: "nada" } }),
      null
    )
    assert.equal(readActionPreview({ preview: "texto" }), null)
    assert.equal(readActionPreview(null), null)
  })

  it("solo conserva los ejemplos y avisos que se pueden leer", () => {
    const preview = readActionPreview({
      preview: {
        ...PREVIEW,
        examples: [
          { label: "Alquiler", detail: 7 },
          { detail: "sin etiqueta" },
          null,
        ],
        warnings: ["Aviso real", "", 7],
      },
    })

    assert.deepEqual(preview?.examples, [{ label: "Alquiler", detail: null }])
    assert.deepEqual(preview?.warnings, ["Aviso real"])
  })

  it("descarta un total que no es una cuenta de registros", () => {
    for (const total of ["3", -1, Number.NaN, Number.POSITIVE_INFINITY]) {
      assert.equal(
        readActionPreview({ preview: { ...PREVIEW, total } }),
        null,
        `total ${String(total)}`
      )
    }
    assert.equal(
      readActionPreview({ preview: { ...PREVIEW, warnings: "nada" } }),
      null
    )
  })
})

describe("agentPreviewIsIrreversible", () => {
  it("reconoce el aviso de irreversible que redacta el back", () => {
    assert.equal(agentPreviewIsIrreversible(PREVIEW), true)
    assert.equal(
      agentPreviewIsIrreversible({ ...PREVIEW, warnings: ["Aviso menor"] }),
      false
    )
    assert.equal(
      agentPreviewIsIrreversible({ ...PREVIEW, warnings: [] }),
      false
    )
  })
})

describe("agentActionOffersKnowledgeExport", () => {
  it("solo el borrado del conocimiento de IA ofrece exportar", () => {
    const deleteKnowledge = readAgentActionView(DELETE_ACTION)
    const deleteTransactions = readAgentActionView({
      ...DELETE_ACTION,
      actionType: "finance_transaction_delete",
      targetModule: "finance",
    })

    assert.ok(deleteKnowledge)
    assert.ok(deleteTransactions)
    assert.equal(agentActionOffersKnowledgeExport(deleteKnowledge), true)
    assert.equal(agentActionOffersKnowledgeExport(deleteTransactions), false)
  })
})
