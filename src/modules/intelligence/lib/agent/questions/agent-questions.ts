import { moneyAmountField } from "@/src/modules/finance"
import type {
  AgentChatQuestion,
  AgentChatUiMessage,
  AgentConversationQuestion,
  AgentQuestionKind,
} from "@/src/modules/intelligence/types/agent-chat.types"
import { formatDate } from "@/src/shared/lib/format/date-format"
import { parseDate } from "@/src/shared/types/wheels.types"

const QUESTION_ANSWERED_STATUS = "ANSWERED"
const QUESTION_PENDING_STATUS = "PENDING"

/** El usuario escribió después: el back ya no acepta la respuesta. */
export const QUESTION_NOT_VIGENT_MESSAGE =
  "La pregunta ya no está vigente: escribe el dato en un mensaje nuevo."

const CHOOSE_ONE_MESSAGE = "Elige una de las opciones."

const QUESTION_EMPTY_MESSAGE: Record<AgentQuestionKind, string> = {
  choice: CHOOSE_ONE_MESSAGE,
  entity: CHOOSE_ONE_MESSAGE,
  text: "Escribe la respuesta.",
  amount: "Escribe el monto.",
  date: "Elige una fecha.",
}

/** El contrato como lo pinta el chat: listas y nulos ya resueltos. */
export function readAgentChatQuestion(
  question: AgentConversationQuestion
): AgentChatQuestion {
  return {
    id: question.id,
    prompt: question.prompt,
    field: question.field,
    kind: question.kind,
    entityType: question.entityType ?? null,
    options: question.options ?? [],
    allowFreeText: question.allowFreeText,
    status:
      question.status === QUESTION_ANSWERED_STATUS
        ? QUESTION_ANSWERED_STATUS
        : QUESTION_PENDING_STATUS,
    answer: question.answer ?? null,
  }
}

/**
 * La única pregunta que se puede responder: la última pendiente con la que el
 * usuario todavía no escribió nada después. Cualquier otra queda de solo
 * lectura, igual que en el back.
 */
export function answerableAgentQuestionId(
  messages: readonly AgentChatUiMessage[]
): string | null {
  let answerable: string | null = null

  for (const message of messages) {
    if (message.role === "user") {
      answerable = null
      continue
    }
    if (message.question?.status === QUESTION_PENDING_STATUS) {
      answerable = message.question.id
    }
  }

  return answerable
}

/** La pregunta queda respondida en el mensaje que la trajo, sin otra consulta. */
export function answerAgentChatQuestion({
  messages,
  questionId,
  answer,
}: {
  messages: readonly AgentChatUiMessage[]
  questionId: string
  answer: string
}): AgentChatUiMessage[] {
  return messages.map((message) =>
    message.question?.id === questionId
      ? {
          ...message,
          question: {
            ...message.question,
            status: QUESTION_ANSWERED_STATUS,
            answer,
          },
        }
      : message
  )
}

/** Lo que se lee de una pregunta respondida: la opción elegida, o el texto. */
export function agentQuestionAnswerLabel(
  question: AgentChatQuestion
): string | null {
  if (question.answer === null) {
    return null
  }
  const chosen = question.options.find(
    (option) => option.value === question.answer
  )
  return chosen?.label ?? question.answer
}

export type AgentQuestionAnswerResult =
  { ok: true; answer: string } | { ok: false; error: string }

/**
 * Valida la respuesta con las mismas reglas que los formularios: una opción de
 * la pregunta, el monto del libro o una fecha existente. Devuelve lo que viaja
 * como mensaje, ya legible.
 */
export function readAgentQuestionAnswer({
  question,
  value,
  locale,
}: {
  question: AgentChatQuestion
  value: string
  locale: string
}): AgentQuestionAnswerResult {
  const trimmed = value.trim()

  if (!trimmed) {
    return { ok: false, error: QUESTION_EMPTY_MESSAGE[question.kind] }
  }

  const chosen = question.options.find((option) => option.value === trimmed)
  if (chosen) {
    return { ok: true, answer: chosen.value }
  }
  if (!question.allowFreeText) {
    return { ok: false, error: CHOOSE_ONE_MESSAGE }
  }

  if (question.kind === "amount") {
    const amount = moneyAmountField().safeParse(trimmed)
    if (!amount.success) {
      return {
        ok: false,
        error: amount.error.issues[0]?.message ?? "Monto mayor que cero",
      }
    }
    return { ok: true, answer: trimmed }
  }

  if (question.kind === "date") {
    if (!parseDate(trimmed)) {
      return { ok: false, error: QUESTION_EMPTY_MESSAGE.date }
    }
    return { ok: true, answer: formatDate(trimmed, locale) }
  }

  return { ok: true, answer: trimmed }
}
