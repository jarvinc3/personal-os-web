import type {
  AgentActionLike,
  AgentActionMailSource,
  AgentActionSourceView,
  AgentActionState,
  AgentBudgetActionView,
} from "@/src/modules/intelligence/types/agent-chat.types"
import { formatDateTime } from "@/src/shared/lib/format/date-format"

export type {
  AgentActionLike,
  AgentActionMailSource,
  AgentActionSourceView,
  AgentActionState,
  AgentBudgetActionView,
} from "@/src/modules/intelligence/types/agent-chat.types"

/** Única capacidad `WRITE` que pinta la tarjeta «Aplicar». */
const BUDGET_UPDATE_LIMIT_ACTION = "finance_budget_update_limit"

type UnknownRecord = Record<string, unknown>

function readRecord(value: unknown): UnknownRecord | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null
  }
  return value as UnknownRecord
}

/** Los montos viajan como cadena decimal con dos decimales (ADR-002). */
function readPayloadText(payload: UnknownRecord, key: string): string | null {
  const value = payload[key]
  return typeof value === "string" && value.trim().length > 0 ? value : null
}

/**
 * Lee el payload que publica `budget-chat.md` para
 * `finance_budget_update_limit`. La tarjeta se pinta con esos campos: no hace
 * falta otra consulta.
 */
export function readAgentBudgetAction(
  action: AgentActionLike
): AgentBudgetActionView | null {
  if (action.actionType !== BUDGET_UPDATE_LIMIT_ACTION) {
    return null
  }
  const payload = readRecord(action.payload)
  if (!payload) {
    return null
  }
  return {
    actionId: action.id,
    actionType: action.actionType,
    policy: action.policy,
    status: action.status,
    outcome: action.outcome ?? null,
    state: actionState(action),
    budgetId: readPayloadText(payload, "budgetId"),
    categoryName: readPayloadText(payload, "categoryName") ?? "Sin categoría",
    currency: readPayloadText(payload, "currency"),
    spentAmount: readPayloadText(payload, "spentAmount"),
    currentLimit: readPayloadText(payload, "currentLimit"),
    proposedLimit: readPayloadText(payload, "proposedLimit"),
    reason: readPayloadText(payload, "reason"),
    source: action.source ?? null,
  }
}

export function actionState(action: AgentActionLike): AgentActionState {
  if (action.status === "SUCCESS" || action.outcome === "EXECUTED") {
    return "applied"
  }
  if (
    action.outcome === "ALREADY_EXECUTED" ||
    action.outcome === "ALREADY_CLAIMED"
  ) {
    return action.outcome === "ALREADY_EXECUTED" ? "applied" : "claimed"
  }
  if (action.status === "CANCELLED" || action.outcome === "CANCELLED") {
    return "cancelled"
  }
  if (action.outcome === "FORBIDDEN" || action.policy === "FORBIDDEN") {
    return "forbidden"
  }
  if (action.status === "FAILED" || action.outcome === "FAILED") {
    return "failed"
  }
  return "pending"
}

/** Resultado de confirmar o cancelar, traducido al estado de la card. */
export function stateFromActionOutcome(outcome: string): AgentActionState {
  switch (outcome) {
    case "EXECUTED":
    case "ALREADY_EXECUTED":
      return "applied"
    case "ALREADY_CLAIMED":
      return "claimed"
    case "CANCELLED":
      return "cancelled"
    case "FORBIDDEN":
      return "forbidden"
    case "FAILED":
      return "failed"
    case "PENDING_CONFIRMATION":
      return "pending"
    default:
      throw new Error(`Resultado de acción no manejado: ${outcome}`)
  }
}

export function isConfirmableBudgetAction(action: AgentActionLike): boolean {
  return action.policy === "CONFIRM_REQUIRED" && action.status === "PENDING"
}

/** Los únicos esquemas que el navegador puede abrir como ruta del correo. */
const MAIL_SOURCE_PROTOCOLS = new Set(["http:", "https:"])

/**
 * El back publica el enlace del correo con el dominio público de la web; la app
 * navega a su ruta interna, que es la parte que le sirve.
 */
function mailSourceHref(link: string | null): string | null {
  if (!link) {
    return null
  }
  if (link.startsWith("/") && !link.startsWith("//")) {
    return link
  }
  if (!URL.canParse(link)) {
    return null
  }
  const url = new URL(link)
  if (!MAIL_SOURCE_PROTOCOLS.has(url.protocol)) {
    return null
  }
  return `${url.pathname}${url.search}${url.hash}`
}

function mailSourceDetail(
  source: AgentActionMailSource,
  locale: string
): string {
  const receivedAt = source.receivedAt
    ? formatDateTime(source.receivedAt, locale)
    : ""
  return [source.sender, receivedAt].filter(Boolean).join(" · ")
}

/**
 * Fuente del correo lista para pintar: `null` si la propuesta no viene de un
 * correo, `unavailable` si el correo se borró y la fila con asunto, remitente,
 * fecha y ruta cuando se puede abrir.
 */
export function readAgentActionSource(
  source: AgentActionMailSource | null | undefined,
  locale: string
): AgentActionSourceView | null {
  if (!source) {
    return null
  }
  const href = mailSourceHref(source.link)
  if (!source.subject || !href) {
    return { kind: "unavailable" }
  }
  const detail = mailSourceDetail(source, locale)
  return {
    kind: "mail",
    subject: source.subject,
    detail,
    href,
    label: detail
      ? `Correo: ${source.subject} · ${detail}`
      : `Correo: ${source.subject}`,
  }
}

/** Vista con las acciones de presupuesto de un turno o de un mensaje. */
export function budgetActionsFromAnswer(
  actions: readonly AgentActionLike[] | undefined
): readonly AgentBudgetActionView[] {
  if (!actions || actions.length === 0) {
    return []
  }
  return actions.flatMap((action) => {
    const view = readAgentBudgetAction(action)
    return view ? [view] : []
  })
}

const ACTION_STATE_LABEL: Record<AgentActionState, string> = {
  pending: "Pendiente",
  applying: "Aplicando",
  applied: "Aplicada",
  claimed: "En proceso",
  cancelled: "Descartada",
  failed: "Falló",
  forbidden: "No permitida",
}

export function agentActionStateLabel(state: AgentActionState): string {
  return ACTION_STATE_LABEL[state]
}
