import type { AgentUsage } from "@/src/modules/intelligence/types/agent-chat.types"

export const AGENT_USAGE_LABEL = "Uso diario de IA"

/** Texto bajo el medidor. El aviso lleva el porcentaje tal como lo entrega el back. */
export function agentUsageNotice(usage: AgentUsage): string | null {
  if (usage.state === "warning") {
    return `Vas por el ${usage.usedPercent} % de tu uso de IA de hoy.`
  }
  if (usage.state === "exhausted") {
    return "El agente sigue respondiendo consultas, pero no hará cambios hasta mañana."
  }
  return null
}

/** Se anuncia solo cuando cambia el estado, no en cada turno. */
export function agentUsageAnnouncement(state: AgentUsage["state"]): string {
  if (state === "warning") {
    return "Te acercas al tope diario de IA."
  }
  if (state === "exhausted") {
    return "El uso de IA de hoy está agotado."
  }
  return ""
}

/** Nunca dinero, tokens ni cantidad de mensajes. */
export function agentUsageMeterLabel(usage: AgentUsage): string {
  return `${usage.usedPercent} % usado hoy`
}

export type AgentUsageSectionState = "loading" | "error" | "ready"

/** La sección de Ajustes: primera carga, fallo o el medidor con su valor. */
export function resolveAgentUsageSectionState({
  isPending,
  isError,
  hasData,
}: {
  isPending: boolean
  isError: boolean
  hasData: boolean
}): AgentUsageSectionState {
  if (isPending) {
    return "loading"
  }

  return isError || !hasData ? "error" : "ready"
}
