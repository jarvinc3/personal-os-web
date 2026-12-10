import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  AGENT_USAGE_LABEL,
  agentUsageAnnouncement,
  agentUsageMeterLabel,
  agentUsageNotice,
  resolveAgentUsageSectionState,
} from "./agent-usage.ts"
import type { AgentUsage } from "@/src/modules/intelligence/types/agent-chat.types.ts"

function usage(overrides: Partial<AgentUsage> = {}): AgentUsage {
  return {
    usedPercent: 74,
    remainingPercent: 26,
    state: "normal",
    resetAt: "2026-12-10T04:00:00.000Z",
    ...overrides,
  }
}

/** Ni dinero, ni tokens, ni cantidad de mensajes. */
function assertNoTechnicalFigures(text: string): void {
  assert.doesNotMatch(
    text,
    /\$|USD|dólar|dólares|token|tokens|mensaje|mensajes/i
  )
}

describe("agentUsageNotice", () => {
  it("no avisa con el uso normal", () => {
    assert.equal(agentUsageNotice(usage()), null)
  })

  it("avisa con el porcentaje del back desde que el estado lo marca", () => {
    const notice = agentUsageNotice(
      usage({ usedPercent: 85, state: "warning" })
    )

    assert.equal(notice, "Vas por el 85 % de tu uso de IA de hoy.")
    assertNoTechnicalFigures(notice ?? "")
  })

  it("al agotarse explica que el agente sigue consultando pero no cambia nada", () => {
    const notice = agentUsageNotice(
      usage({ usedPercent: 100, state: "exhausted" })
    )

    assert.equal(
      notice,
      "El agente sigue respondiendo consultas, pero no hará cambios hasta mañana."
    )
    assertNoTechnicalFigures(notice ?? "")
  })
})

describe("agentUsageAnnouncement", () => {
  it("anuncia solo aviso y agotado", () => {
    assert.equal(
      agentUsageAnnouncement("warning"),
      "Te acercas al tope diario de IA."
    )
    assert.equal(
      agentUsageAnnouncement("exhausted"),
      "El uso de IA de hoy está agotado."
    )
    assert.equal(agentUsageAnnouncement("normal"), "")
  })

  it("no repite el porcentaje: el anuncio cambia solo con el estado", () => {
    assert.equal(
      agentUsageAnnouncement("warning"),
      agentUsageAnnouncement("warning")
    )
    assertNoTechnicalFigures(agentUsageAnnouncement("exhausted"))
  })
})

describe("agentUsageMeterLabel", () => {
  it("pinta el porcentaje usado de hoy", () => {
    assert.equal(agentUsageMeterLabel(usage()), "74 % usado hoy")
    assertNoTechnicalFigures(agentUsageMeterLabel(usage()))
  })

  it("nombra el cupo sin cifras técnicas", () => {
    assert.equal(AGENT_USAGE_LABEL, "Uso diario de IA")
  })
})

describe("resolveAgentUsageSectionState", () => {
  it("carga, reintenta o pinta el medidor", () => {
    assert.equal(
      resolveAgentUsageSectionState({
        isPending: true,
        isError: false,
        hasData: false,
      }),
      "loading"
    )
    assert.equal(
      resolveAgentUsageSectionState({
        isPending: false,
        isError: true,
        hasData: false,
      }),
      "error"
    )
    assert.equal(
      resolveAgentUsageSectionState({
        isPending: false,
        isError: false,
        hasData: false,
      }),
      "error"
    )
    assert.equal(
      resolveAgentUsageSectionState({
        isPending: false,
        isError: false,
        hasData: true,
      }),
      "ready"
    )
  })
})
