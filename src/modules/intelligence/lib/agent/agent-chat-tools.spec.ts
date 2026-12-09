import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  agentToolGroupLabel,
  toolLinesFromHistory,
  upsertAgentToolLine,
} from "./agent-chat-tools.ts"
import type {
  AgentChatToolLine,
  AgentConversationToolCall,
} from "@/src/modules/intelligence/types/agent-chat.types.ts"

function toolLine(
  overrides: Partial<AgentChatToolLine> = {}
): AgentChatToolLine {
  return {
    callId: "call-1",
    label: "Consultando presupuestos…",
    status: "running",
    ...overrides,
  }
}

describe("upsertAgentToolLine", () => {
  it("abre una línea cuando la llamada empieza", () => {
    assert.deepEqual(upsertAgentToolLine(undefined, toolLine()), [toolLine()])
  })

  it("actualiza la misma línea cuando la llamada termina", () => {
    const running = toolLine()
    const done = toolLine({ label: "Consulté presupuestos", status: "done" })

    assert.deepEqual(upsertAgentToolLine([running], done), [done])
  })

  it("suma una segunda llamada detrás de la primera", () => {
    const first = toolLine()
    const second = toolLine({ callId: "call-2", label: "Consulté cuentas" })

    assert.deepEqual(upsertAgentToolLine([first], second), [first, second])
  })
})

describe("agentToolGroupLabel", () => {
  it("nombra cuántas cosas consultó", () => {
    assert.equal(
      agentToolGroupLabel([toolLine(), toolLine({ callId: "call-2" })]),
      "Consulté 2 cosas"
    )
  })

  it("avisa cuántas fallaron", () => {
    assert.equal(
      agentToolGroupLabel([
        toolLine({ callId: "call-1", status: "error" }),
        toolLine({ callId: "call-2", status: "error" }),
        toolLine({ callId: "call-3", status: "done" }),
      ]),
      "Consulté 3 cosas, 2 fallaron"
    )
  })

  it("concuerda en singular con una sola falla", () => {
    assert.equal(
      agentToolGroupLabel([
        toolLine({ callId: "call-1", status: "error" }),
        toolLine({ callId: "call-2", status: "done" }),
      ]),
      "Consulté 2 cosas, 1 falló"
    )
  })
})

describe("toolLinesFromHistory", () => {
  it("pinta las llamadas guardadas en su estado final", () => {
    const calls: readonly AgentConversationToolCall[] = [
      {
        callId: "call-1",
        capabilityId: "finance_monthly_summary",
        effect: "READ",
        label: "Consulté presupuestos de diciembre",
        ok: true,
      },
      {
        callId: "call-2",
        capabilityId: "finance_budget_limit",
        effect: "WRITE",
        label: "No pude aplicar el tope",
        ok: false,
        actionId: "action-9",
      },
    ]

    assert.deepEqual(toolLinesFromHistory(calls), [
      {
        callId: "call-1",
        label: "Consulté presupuestos de diciembre",
        status: "done",
      },
      {
        callId: "call-2",
        label: "No pude aplicar el tope",
        status: "error",
        actionId: "action-9",
      },
    ])
  })

  it("no inventa líneas cuando el turno no usó herramientas", () => {
    assert.deepEqual(toolLinesFromHistory(undefined), [])
  })
})
