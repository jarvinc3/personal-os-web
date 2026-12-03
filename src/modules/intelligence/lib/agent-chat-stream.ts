import type {
  AgentConversationAnswer,
  AgentConversationAction,
  AgentStreamEvent,
} from "@/src/modules/intelligence/types/agent-chat.types"

const EVENT_SEPARATOR = "\n\n"

export const AGENT_STREAM_ERROR_CODES = {
  incomplete: "STREAM_INCOMPLETE",
  invalidEvent: "STREAM_INVALID_EVENT",
  eventError: "STREAM_EVENT_ERROR",
} as const

export type AgentStreamErrorCode =
  (typeof AGENT_STREAM_ERROR_CODES)[keyof typeof AGENT_STREAM_ERROR_CODES]

/**
 * Fallo del turno que conserva el código real. La vista lo usa para explicar
 * qué pasó y si conviene reintentar; el mensaje del proveedor no se muestra tal
 * cual porque puede ser técnico o traer detalles internos.
 */
export class AgentStreamError extends Error {
  readonly code: string
  readonly retryable: boolean

  constructor(
    message: string,
    options: { code: string; retryable: boolean; cause?: unknown }
  ) {
    super(
      message,
      options.cause === undefined ? undefined : { cause: options.cause }
    )
    this.name = "AgentStreamError"
    this.code = options.code
    this.retryable = options.retryable
  }
}

/** Separa bloques SSE completos y deja el resto para el siguiente trozo. */
export function splitSseBlocks(buffer: string): {
  blocks: string[]
  rest: string
} {
  const normalized = buffer.replace(/\r\n/g, "\n")
  const parts = normalized.split(EVENT_SEPARATOR)
  const rest = parts.pop() ?? ""
  return { blocks: parts.filter((block) => block.trim().length > 0), rest }
}

/** Devuelve el `data` de un bloque SSE; null si el bloque no lo trae. */
export function readSseData(block: string): string | null {
  const eventPayload = block
    .split("\n")
    .filter((line) => line.startsWith("data:"))
    .map((line) => line.slice(5).replace(/^ /, ""))
    .join("\n")
  return eventPayload.length > 0 ? eventPayload : null
}

function parseEventData(eventPayload: string): AgentStreamEvent {
  let parsed: unknown
  try {
    parsed = JSON.parse(eventPayload)
  } catch (error) {
    throw new AgentStreamError(
      "El agente envió un evento que no se puede leer",
      {
        code: AGENT_STREAM_ERROR_CODES.invalidEvent,
        retryable: true,
        cause: error,
      }
    )
  }
  if (
    typeof parsed !== "object" ||
    parsed === null ||
    Array.isArray(parsed) ||
    typeof (parsed as { type?: unknown }).type !== "string"
  ) {
    throw new AgentStreamError("El agente devolvió un evento sin tipo", {
      code: AGENT_STREAM_ERROR_CODES.invalidEvent,
      retryable: true,
    })
  }
  return parsed as AgentStreamEvent
}

/**
 * Lee el cuerpo SSE del agente y devuelve la respuesta del evento `done`.
 * Un cuerpo que termina sin `done` es un corte, no una respuesta vacía: se
 * lanza para que la vista pueda recuperar el turno con el mismo
 * `clientMessageId` en vez de tragarse el fallo.
 */
export async function readAgentStream({
  body,
  signal,
  onEvent,
}: {
  body: ReadableStream<Uint8Array>
  signal?: AbortSignal
  onEvent: (event: AgentStreamEvent) => void
}): Promise<AgentConversationAnswer> {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buffer = ""
  let completed: AgentConversationAnswer | null = null

  const consume = (blocks: string[]) => {
    for (const block of blocks) {
      const eventPayload = readSseData(block)
      if (!eventPayload) {
        continue
      }
      const event = parseEventData(eventPayload)
      if (event.type === "error") {
        throw new AgentStreamError(event.message, {
          code: event.code ?? AGENT_STREAM_ERROR_CODES.eventError,
          retryable: true,
        })
      }
      onEvent(event)
      if (event.type === "done") {
        const { type: eventType, ...answer } = event
        void eventType
        completed = answer
      }
    }
  }

  try {
    while (true) {
      if (signal?.aborted) {
        throw new DOMException("La respuesta se canceló", "AbortError")
      }
      const { done, value } = await reader.read()
      if (done) {
        break
      }
      buffer += decoder.decode(value, { stream: true })
      const { blocks, rest } = splitSseBlocks(buffer)
      buffer = rest
      consume(blocks)
    }
    buffer += decoder.decode()
    consume(splitSseBlocks(`${buffer}\n\n`).blocks)
  } finally {
    reader.releaseLock()
  }

  if (!completed) {
    throw new AgentStreamError(
      "La respuesta del agente terminó sin completarse",
      {
        code: AGENT_STREAM_ERROR_CODES.incomplete,
        retryable: true,
      }
    )
  }
  return completed
}

/** Acciones que llegaron con un `done`; el historial no las repite por mensaje. */
export function actionsFromAnswer(
  answer: AgentConversationAnswer
): readonly AgentConversationAction[] {
  return answer.actions ?? []
}
