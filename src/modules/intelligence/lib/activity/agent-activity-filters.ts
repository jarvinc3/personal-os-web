import { API_ENDPOINTS } from "@/src/shared/constants/api-endpoints"

import { agentModuleLabel } from "@/src/modules/intelligence/lib/shared/agent-module-label"
import { AGENT_ACTIVITY_STATE_LABELS } from "@/src/modules/intelligence/lib/activity/agent-activity"
import type {
  AgentActivityFilterState,
  AgentActivityItem,
} from "@/src/modules/intelligence/types/agent-activity.types"

/** Tope por página del historial; el back acepta 1 a 100 y usa 20 por defecto. */
export const AGENT_ACTIVITY_PAGE_SIZE = 20
export const ALL_AGENT_ACTIVITY_MODULES = "all"
export const ALL_AGENT_ACTIVITY_STATES = "all"

export type AgentActivityStateFilter = AgentActivityFilterState | "all"

export const AGENT_ACTIVITY_FILTER_STATES: readonly AgentActivityFilterState[] =
  ["pending", "applied", "failed", "cancelled", "undone"]

export type AgentActivityFilterOption = {
  value: string
  label: string
}

/** Módulos presentes en lo cargado, más el elegido, para no perder el filtro. */
export function agentActivityModuleOptions({
  items,
  selectedModule,
}: {
  items: readonly AgentActivityItem[]
  selectedModule: string
}): AgentActivityFilterOption[] {
  const slugs = new Set(
    items.map((item) => item.targetModule.trim()).filter(Boolean)
  )

  if (selectedModule !== ALL_AGENT_ACTIVITY_MODULES) {
    slugs.add(selectedModule)
  }

  const modules = [...slugs]
    .map((slug) => ({ value: slug, label: agentModuleLabel(slug) }))
    .sort((left, right) => left.label.localeCompare(right.label, "es"))

  return [
    { value: ALL_AGENT_ACTIVITY_MODULES, label: "Todos los módulos" },
    ...modules,
  ]
}

export function agentActivityStateOptions(): AgentActivityFilterOption[] {
  return [
    { value: ALL_AGENT_ACTIVITY_STATES, label: "Todos los estados" },
    ...AGENT_ACTIVITY_FILTER_STATES.map((state) => ({
      value: state,
      label: AGENT_ACTIVITY_STATE_LABELS[state],
    })),
  ]
}

/** El selector devuelve texto; solo estos valores son un estado del historial. */
export function isAgentActivityStateFilter(
  value: string
): value is AgentActivityStateFilter {
  return (
    value === ALL_AGENT_ACTIVITY_STATES ||
    (AGENT_ACTIVITY_FILTER_STATES as readonly string[]).includes(value)
  )
}

/**
 * Ruta de una página del historial. El cursor es opaco y no guarda los filtros,
 * así que cada página repite módulo y estado.
 */
export function agentActivityQueryPath({
  cursor,
  module,
  state,
}: {
  cursor: string | null
  module: string
  state: AgentActivityStateFilter
}): string {
  const params = new URLSearchParams({
    limit: String(AGENT_ACTIVITY_PAGE_SIZE),
  })

  if (module !== ALL_AGENT_ACTIVITY_MODULES) {
    params.set("module", module)
  }

  if (state !== ALL_AGENT_ACTIVITY_STATES) {
    params.set("state", state)
  }

  if (cursor) {
    params.set("cursor", cursor)
  }

  return `${API_ENDPOINTS.INTELLIGENCE.ACTIONS}?${params.toString()}`
}
