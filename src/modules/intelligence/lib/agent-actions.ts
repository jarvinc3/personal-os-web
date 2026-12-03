import type {
  AgentActionLike,
  AgentActionState,
  AgentBudgetActionView,
} from "@/src/modules/intelligence/types/agent-chat.types"

export type {
  AgentActionLike,
  AgentActionState,
  AgentBudgetActionView,
} from "@/src/modules/intelligence/types/agent-chat.types"

const BUDGET_ACTION_PATTERN = /budget/i

const BUDGET_PAYLOAD_KEYS = {
  budgetId: ["budgetId", "budget_id"],
  categoryName: ["categoryName", "category_name"],
  currency: ["currency", "currencyCode", "currency_code"],
  spentAmount: ["spentAmount", "spent_amount"],
  currentLimit: ["currentLimit", "current_limit"],
  proposedLimit: ["proposedLimit", "proposed_limit", "newLimit", "new_limit"],
  reason: ["reason", "explanation"],
  periodLabel: ["periodLabel", "period_label"],
  conversationId: ["conversationId", "conversation_id"],
  messageId: [
    "messageId",
    "message_id",
    "clientMessageId",
    "client_message_id",
  ],
} as const

type UnknownRecord = Record<string, unknown>

function readRecord(value: unknown): UnknownRecord | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null
  }
  return value as UnknownRecord
}

function readString(
  record: UnknownRecord,
  keys: readonly string[]
): string | null {
  for (const key of keys) {
    const value = record[key]
    if (typeof value === "string" && value.trim().length > 0) {
      return value
    }
  }
  return null
}

function readMoney(
  record: UnknownRecord,
  keys: readonly string[]
): string | number | null {
  for (const key of keys) {
    const value = record[key]
    if (typeof value === "number" && Number.isFinite(value)) {
      return value
    }
    if (typeof value === "string" && value.trim().length > 0) {
      return value
    }
  }
  return null
}

/**
 * Lee del payload la propuesta de presupuesto con nombres tolerantes: el
 * contrato final lo publica el back y los dos campos de dinero pueden llegar
 * como string (regla del repo) o como número de una versión anterior.
 */
export function readAgentBudgetAction(
  action: AgentActionLike
): AgentBudgetActionView | null {
  const payload = readRecord(action.payload)
  if (!payload) {
    return null
  }
  const looksLikeBudget =
    BUDGET_ACTION_PATTERN.test(action.actionType) ||
    readMoney(payload, BUDGET_PAYLOAD_KEYS.proposedLimit) !== null
  if (!looksLikeBudget) {
    return null
  }
  const categoryName =
    readString(payload, BUDGET_PAYLOAD_KEYS.categoryName) ?? "Sin categoría"
  return {
    actionId: action.id,
    actionType: action.actionType,
    policy: action.policy,
    status: action.status,
    outcome: action.outcome ?? null,
    state: actionState(action),
    budgetId: readString(payload, BUDGET_PAYLOAD_KEYS.budgetId),
    categoryName,
    currency: readString(payload, BUDGET_PAYLOAD_KEYS.currency),
    spentAmount: readMoney(payload, BUDGET_PAYLOAD_KEYS.spentAmount),
    currentLimit: readMoney(payload, BUDGET_PAYLOAD_KEYS.currentLimit),
    proposedLimit: readMoney(payload, BUDGET_PAYLOAD_KEYS.proposedLimit),
    reason: readString(payload, BUDGET_PAYLOAD_KEYS.reason),
    periodLabel: readString(payload, BUDGET_PAYLOAD_KEYS.periodLabel),
    conversationId: readString(payload, BUDGET_PAYLOAD_KEYS.conversationId),
    messageId: readString(payload, BUDGET_PAYLOAD_KEYS.messageId),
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

/** Vista con las acciones de presupuesto que llegaron en un turno. */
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
