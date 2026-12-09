import type { components } from "@/src/config/api-contract/api-schema"
import type { AgentMemoryProposal } from "@/src/modules/intelligence/types/memories.types"

type AiSchemas = components["schemas"]

/** Nombres del feature para los DTO de conversaciones del contrato. */
export type AgentConversationSummary = AiSchemas["AiConversationSummaryDto"]
export type AgentConversationPage = AiSchemas["AiConversationPageDto"]
export type AgentConversationDetail = AiSchemas["AiConversationDetailDto"]
export type AgentConversationMessage = AiSchemas["AiConversationMessageDto"]
export type AgentConversationCreated = AiSchemas["AiConversationCreatedDto"]
export type AgentUsage = AiSchemas["AiBudgetUsageDto"]
export type AgentConversationAnswer = AiSchemas["AiConversationAnswerDto"]
export type AgentConversationAction = AiSchemas["AiConversationActionDto"]
/**
 * Acción propia con su estado final. El contrato no fija el tipo de los campos
 * nulables, así que `undoBlockedReason` llega como objeto; el API manda el
 * motivo en español.
 */
export type AgentActionDetail = Omit<
  AiSchemas["AiActionDto"],
  "undoBlockedReason"
> & { undoBlockedReason: string | null }
export type AgentActionResult = AiSchemas["AiActionResultDto"]
type ContractInvocationContext = AiSchemas["AiInvocationContextDto"]
type ContractInvocationEntityRef = AiSchemas["AiInvocationEntityRefDto"]

/** Tipo de entidad del contexto que el contrato publica y el API acepta. */
export type AgentInvocationEntityType = ContractInvocationEntityRef["type"]

/**
 * Referencia mínima al correo de origen. Los cuatro campos en `null` significan
 * que el correo ya no existe; nunca viaja el cuerpo del mensaje.
 */
export type AgentActionMailSource = AiSchemas["AiActionEmailSourceDto"]

/** Opción de una pregunta: lo que vuelve al elegir y lo que se lee. */
export type AgentQuestionOption = AiSchemas["AiQuestionOptionDto"]

/** La pregunta que publica el contrato, en el turno y en el historial. */
export type AgentConversationQuestion = AiSchemas["AiConversationQuestionDto"]

export type AgentQuestionKind = AgentConversationQuestion["kind"]
export type AgentQuestionEntityType = NonNullable<
  AgentConversationQuestion["entityType"]
>

/**
 * La pregunta como la pinta el chat: el contrato normalizado y su estado.
 * Respondida es de solo lectura; `answer` es lo que se envió.
 */
export type AgentChatQuestion = {
  id: string
  prompt: string
  field: string
  kind: AgentQuestionKind
  entityType: AgentQuestionEntityType | null
  options: readonly AgentQuestionOption[]
  allowFreeText: boolean
  status: "PENDING" | "ANSWERED"
  answer: string | null
}

/** DTO del turno o de una sugerencia; `outcome` solo viene en el primero. */
export type AgentActionLike = Pick<
  AgentConversationAction,
  "id" | "actionType" | "policy" | "status" | "payload"
> & {
  outcome?: AgentConversationAction["outcome"] | AgentActionDetail["outcome"]
  /** Una acción vieja o de una notificación puede no traer la fuente. */
  source?: AgentActionMailSource | null
}

export type AgentActionState =
  | "pending"
  | "applying"
  | "applied"
  | "claimed"
  | "cancelled"
  | "failed"
  | "forbidden"

/** Propuesta de presupuesto ya leída del payload, lista para pintar. */
export type AgentBudgetActionView = {
  actionId: string
  actionType: string
  policy: AgentActionLike["policy"]
  status: AgentActionLike["status"]
  outcome: AgentActionLike["outcome"] | null
  state: AgentActionState
  budgetId: string | null
  categoryName: string
  currency: string | null
  spentAmount: string | null
  currentLimit: string | null
  proposedLimit: string | null
  reason: string | null
  source: AgentActionMailSource | null
}

/**
 * Fuente del correo ya decidida para pintar: la fila con su enlace o el aviso
 * de que el correo ya no está. `null` significa que no viene de un correo.
 */
export type AgentActionSourceView =
  | {
      kind: "mail"
      subject: string
      detail: string
      href: string
      label: string
    }
  | { kind: "unavailable" }

export type AgentInvocationEntityRef = {
  type: AgentInvocationEntityType
  id: string
}

export type AgentInvocationContext = Omit<
  ContractInvocationContext,
  "entityRef"
> & {
  entityRef?: AgentInvocationEntityRef
}

/** El contrato ya publica el envío; el cliente fija `stream` y el id del turno. */
export type AgentSendMessageBody = Omit<
  AiSchemas["SendAiConversationMessageDto"],
  "clientMessageId" | "stream" | "context"
> & {
  clientMessageId: string
  stream: true
  context?: AgentInvocationContext
}

export type AgentToolEffect = AiSchemas["AiConversationToolCallDto"]["effect"]

/** Lo que el back entrega de una herramienta: etiqueta y resultado, sin datos crudos. */
export type AgentConversationToolCall = AiSchemas["AiConversationToolCallDto"]

/** Una línea del mensaje del asistente: en curso, terminada o fallida. */
export type AgentChatToolLine = {
  callId: string
  label: string
  status: "running" | "done" | "error"
  actionId?: string
}

/** El `status` de una llamada llega en dos eventos: inicio y fin. */
export type AgentStreamToolStart = {
  type: "tool_start"
  callId: string
  capabilityId: string
  moduleSlug?: string
  effect?: AgentToolEffect
  label: string
}

export type AgentStreamToolEnd = {
  type: "tool_end"
  callId: string
  capabilityId: string
  ok: boolean
  label: string
  summary: string
  actionId?: string
}

export type AgentStreamEvent =
  | { type: "start"; conversationId: string }
  | { type: "status"; message: string }
  | AgentStreamToolStart
  | AgentStreamToolEnd
  | { type: "chunk"; content: string }
  | { type: "reset" }
  | ({ type: "question" } & AgentConversationQuestion)
  | ({ type: "done" } & AgentConversationAnswer)
  | { type: "error"; message: string; code?: string }

export type AgentChatUiMessage = {
  id: string
  role: "user" | "assistant"
  content: string
  status: "streaming" | "error" | "done"
  clientMessageId?: string
  provider?: string
  model?: string
  actions?: readonly AgentBudgetActionView[]
  /** Dato que el agente propone recordar en este turno, a la espera de decisión. */
  memoryProposal?: AgentMemoryProposal
  /** Dato que falta: el turno terminó esperando la respuesta. */
  question?: AgentChatQuestion
  tools?: readonly AgentChatToolLine[]
  error?: {
    code: string
    title: string
    message: string
    isRetryable: boolean
  }
}
