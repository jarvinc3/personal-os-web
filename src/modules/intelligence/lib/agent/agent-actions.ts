import type {
  AgentActionLike,
  AgentActionMailSource,
  AgentActionPreview,
  AgentActionPreviewExample,
  AgentActionResult,
  AgentActionSourceView,
  AgentActionState,
  AgentActionView,
  AgentBudgetActionView,
} from "@/src/modules/intelligence/types/agent-chat.types"
import { ApiError } from "@/src/config/api-client.utils"
import { formatDateTime } from "@/src/shared/lib/format/date-format"
import { irreversibleProposalWarning } from "@/src/modules/intelligence/lib/agent/agent-action-undo"

export type {
  AgentActionLike,
  AgentActionMailSource,
  AgentActionPreview,
  AgentActionPreviewExample,
  AgentActionSourceView,
  AgentActionState,
  AgentActionView,
  AgentBudgetActionView,
  AgentIrreversibleActionView,
  AgentPreviewActionView,
} from "@/src/modules/intelligence/types/agent-chat.types"

/** Única capacidad `WRITE` con una tarjeta propia, aparte de la vista previa. */
const BUDGET_UPDATE_LIMIT_ACTION = "finance_budget_update_limit"

/** Capacidad que borra los datos de IA: su tarjeta ofrece exportarlos antes. */
const AI_KNOWLEDGE_DELETE_ACTION = "ai_knowledge_delete"

/**
 * Resultado de confirmar que no aplica nada: la propuesta sigue pendiente con
 * otra vista previa. Lo compara la tarjeta y lo traduce el estado.
 */
export const PREVIEW_CHANGED_OUTCOME =
  "PREVIEW_CHANGED" satisfies AgentActionResult["outcome"]

/** Así empieza el aviso de irreversible que redacta el back. */
const IRREVERSIBLE_WARNING_START = "Esta acción no se puede deshacer"

type UnknownRecord = Record<string, unknown>

function readRecord(value: unknown): UnknownRecord | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null
  }
  return value as UnknownRecord
}

function readText(value: unknown): string | null {
  return typeof value === "string" && value.trim().length > 0 ? value : null
}

/** Los montos viajan como cadena decimal con dos decimales (ADR-002). */
function readPayloadText(payload: UnknownRecord, key: string): string | null {
  return readText(payload[key])
}

function readPreviewExample(value: unknown): AgentActionPreviewExample[] {
  const example = readRecord(value)
  const label = example ? readText(example.label) : null
  if (!example || !label) {
    return []
  }
  return [{ label, detail: readText(example.detail) }]
}

/**
 * Una vista previa guardada se lee sin confiar en su forma: un back que todavía
 * no publica el bloque, o una fila vieja, dejan la acción como estaba.
 */
function readPreview(value: unknown): AgentActionPreview | null {
  const preview = readRecord(value)
  if (!preview) {
    return null
  }
  const summary = readText(preview.summary)
  const total = preview.total
  if (
    !summary ||
    typeof total !== "number" ||
    !Number.isFinite(total) ||
    total < 0 ||
    !Array.isArray(preview.examples) ||
    !Array.isArray(preview.warnings)
  ) {
    return null
  }
  return {
    summary,
    total,
    examples: preview.examples.flatMap(readPreviewExample),
    warnings: preview.warnings.flatMap((warning) => {
      const text = readText(warning)
      return text ? [text] : []
    }),
  }
}

/**
 * Lo que la acción va a afectar. El contrato ya publica `preview`; se valida
 * igual porque una fila guardada o un back anterior traen otra forma.
 */
export function readActionPreview(action: unknown): AgentActionPreview | null {
  const record = readRecord(action)
  return record ? readPreview(record.preview) : null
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
    kind: "budget",
    actionId: action.id,
    actionType: action.actionType,
    targetModule: action.targetModule ?? null,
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
export function stateFromActionOutcome(
  outcome: AgentActionResult["outcome"]
): AgentActionState {
  // `PREVIEW_CHANGED` no aplica nada: la propuesta sigue pendiente con la vista
  // previa nueva, y el usuario confirma otra vez sobre lo que ahora ve.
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
    case PREVIEW_CHANGED_OUTCOME:
      return "pending"
    default:
      throw new Error(`Resultado de acción no manejado: ${outcome}`)
  }
}

/**
 * La tarjeta de una propuesta: la de presupuesto cuando cambia un tope y, para
 * las masivas o destructivas, la que pinta lo que la acción va a afectar. Una
 * acción sin vista previa no tiene tarjeta.
 */
export function readAgentActionView(
  action: AgentActionLike
): AgentActionView | null {
  const budget = readAgentBudgetAction(action)
  if (budget) {
    return budget
  }
  const preview = readActionPreview(action)
  if (preview) {
    return {
      kind: "preview",
      actionId: action.id,
      actionType: action.actionType,
      targetModule: action.targetModule ?? null,
      policy: action.policy,
      status: action.status,
      outcome: action.outcome ?? null,
      state: actionState(action),
      source: action.source ?? null,
      preview,
    }
  }
  const warning = irreversibleProposalWarning(action.actionType)
  if (!warning) {
    return null
  }
  return {
    kind: "irreversible",
    actionId: action.id,
    actionType: action.actionType,
    targetModule: action.targetModule ?? null,
    policy: action.policy,
    status: action.status,
    outcome: action.outcome ?? null,
    state: actionState(action),
    source: action.source ?? null,
    warning,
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

/** Vista con las acciones de un turno o de un mensaje: presupuesto y vista previa. */
export function agentActionViews(
  actions: readonly AgentActionLike[] | undefined
): readonly AgentActionView[] {
  if (!actions || actions.length === 0) {
    return []
  }
  return actions.flatMap((action) => {
    const view = readAgentActionView(action)
    return view ? [view] : []
  })
}

/**
 * Las acciones irreversibles llevan icono de alerta. El contrato no publica la
 * reversibilidad de una propuesta pendiente, así que la tarjeta reconoce el
 * aviso que ya viene redactado; si no está, la acción no se pinta como tal.
 */
export function agentPreviewIsIrreversible(
  preview: AgentActionPreview
): boolean {
  return preview.warnings.some((warning) =>
    warning.startsWith(IRREVERSIBLE_WARNING_START)
  )
}

/** El borrado de los datos de IA ofrece exportarlos antes de confirmar. */
export function agentActionOffersKnowledgeExport(
  action: AgentActionView
): boolean {
  return action.actionType === AI_KNOWLEDGE_DELETE_ACTION
}

/**
 * Un fallo al confirmar o descartar: el 409 dice que la propuesta ya cambió y
 * el resto se explica sin el texto técnico del API.
 */
export function describeAgentActionFailure(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 404) {
      return "La propuesta ya no existe."
    }
    if (error.status === 409) {
      return "La propuesta ya no está pendiente. Recarga la conversación."
    }
    return error.message
  }
  return "No se pudo completar la operación. Inténtalo otra vez."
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
