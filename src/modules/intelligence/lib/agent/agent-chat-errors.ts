import { ApiError } from "@/src/config/api-client.utils"
import {
  AGENT_STREAM_ERROR_CODES,
  AgentStreamError,
} from "@/src/modules/intelligence/lib/agent/agent-chat-stream"

export type AgentChatErrorInfo = {
  /** Código estable para el log y las pruebas; no se pinta crudo. */
  code: string
  title: string
  message: string
  isRetryable: boolean
}

const NETWORK_CODES = new Set([
  "ECONNREFUSED",
  "ECONNRESET",
  "ENOTFOUND",
  "ETIMEDOUT",
  "UND_ERR_CONNECT_TIMEOUT",
  "NETWORK_ERROR",
  "PROVIDER_TIMEOUT",
  "PROVIDER_COOLDOWN",
  "RATE_LIMITED",
  "INSUFFICIENT_CREDITS",
])

function codeFromStream(error: AgentStreamError): string {
  return error.code.toUpperCase()
}

/** Código del límite diario de mensajes del agente. */
const DAILY_LIMIT_CODE = "AI_CHAT_DAILY_LIMIT_REACHED"

/** Copia del límite diario: el reintento no sirve hasta el día siguiente. */
const DAILY_LIMIT_INFO: AgentChatErrorInfo = {
  code: DAILY_LIMIT_CODE,
  title: "Llegaste al límite de hoy",
  message:
    "El agente permite un número fijo de mensajes por día. Mañana puedes seguir la conversación donde la dejaste.",
  isRetryable: false,
}

/** Códigos del evento `error` que publica el back en `budget-chat.md`. */
type BackStreamErrorCode =
  | "TURN_TIMEOUT"
  | "PROVIDER_UNAVAILABLE"
  | "CONVERSATION_NOT_FOUND"
  | "INVALID_REQUEST"
  | "AI_CHAT_DAILY_LIMIT_REACHED"
  | "INTERNAL"

/**
 * Título y reintento de cada código del back. El mensaje lo escribe el back en
 * español y viaja en el evento; aquí solo se decide qué ofrece la vista.
 */
const BACK_STREAM_ERROR_INFO: Record<
  BackStreamErrorCode,
  { title: string; isRetryable: boolean }
> = {
  TURN_TIMEOUT: { title: "El agente tardó demasiado", isRetryable: true },
  PROVIDER_UNAVAILABLE: {
    title: "El agente no está disponible",
    isRetryable: true,
  },
  CONVERSATION_NOT_FOUND: {
    title: "La conversación ya no está disponible",
    isRetryable: false,
  },
  INVALID_REQUEST: {
    title: "No se pudo enviar el mensaje",
    isRetryable: false,
  },
  AI_CHAT_DAILY_LIMIT_REACHED: {
    title: DAILY_LIMIT_INFO.title,
    isRetryable: DAILY_LIMIT_INFO.isRetryable,
  },
  INTERNAL: { title: "El agente falló", isRetryable: true },
}

const UNEXPECTED_STREAM_MESSAGE =
  "El agente no pudo completar la respuesta. Reintenta el mismo turno."

function backStreamErrorInfo(
  code: string
): { title: string; isRetryable: boolean } | null {
  return code in BACK_STREAM_ERROR_INFO
    ? BACK_STREAM_ERROR_INFO[code as BackStreamErrorCode]
    : null
}

const STREAM_MESSAGES: Record<string, Omit<AgentChatErrorInfo, "code">> = {
  [AGENT_STREAM_ERROR_CODES.incomplete]: {
    title: "La respuesta se cortó",
    message:
      "El agente no terminó de responder. Puedes reintentar este turno sin escribir de nuevo.",
    isRetryable: true,
  },
  [AGENT_STREAM_ERROR_CODES.invalidEvent]: {
    title: "La respuesta llegó incompleta",
    message:
      "No se pudo leer lo que envió el agente. Reintenta el turno; el mensaje no se duplica.",
    isRetryable: true,
  },
}

function describeHttpError(error: ApiError): AgentChatErrorInfo {
  if (error.status === 401) {
    return {
      code: `${error.status}`,
      title: "La sesión expiró",
      message: "Vuelve a iniciar sesión para seguir hablando con el agente.",
      isRetryable: false,
    }
  }
  if (error.status === 402) {
    return {
      code: `${error.status}`,
      title: "El agente no tiene saldo",
      message:
        "El proveedor del agente rechazó la solicitud por falta de saldo. Prueba más tarde.",
      isRetryable: true,
    }
  }
  if (error.status === 408) {
    return {
      code: `${error.status}`,
      title: "El agente tardó demasiado",
      message:
        "La respuesta superó el tiempo máximo. Reintenta el mismo turno; no se duplica tu mensaje.",
      isRetryable: true,
    }
  }
  if (error.code === DAILY_LIMIT_CODE) {
    return DAILY_LIMIT_INFO
  }
  if (error.status === 429) {
    return {
      code: `${error.status}`,
      title: "Demasiadas solicitudes",
      message:
        "El agente está recibiendo muchas preguntas. Espera un momento y reintenta.",
      isRetryable: true,
    }
  }
  if (error.status === 503) {
    return {
      code: error.code ?? `${error.status}`,
      title: "El agente no está disponible",
      message:
        "El proveedor no respondió. Reintenta en unos segundos; tu mensaje ya quedó guardado.",
      isRetryable: true,
    }
  }
  if (error.status >= 500) {
    return {
      code: error.code ?? `${error.status}`,
      title: "El agente falló",
      message:
        "Ocurrió un error al generar la respuesta. Reintenta el mismo turno.",
      isRetryable: true,
    }
  }
  return {
    code: error.code ?? `${error.status}`,
    title: "No se pudo enviar el mensaje",
    message: error.message,
    isRetryable: true,
  }
}

/**
 * Traduce el fallo real a un texto que la persona entiende y conserva el
 * código para el log. Un corte del stream y un problema del proveedor se
 * cuentan distinto; el código HTTP crudo nunca se pinta.
 */
export function describeAgentChatError(error: unknown): AgentChatErrorInfo {
  if (error instanceof AgentStreamError) {
    const code = codeFromStream(error)
    const backInfo = backStreamErrorInfo(code)
    if (backInfo) {
      return {
        code,
        ...backInfo,
        message: error.message.trim() || UNEXPECTED_STREAM_MESSAGE,
      }
    }
    const known = STREAM_MESSAGES[code]
    if (known) {
      return { code, ...known }
    }
    if (NETWORK_CODES.has(code)) {
      return {
        code,
        title: "El agente se interrumpió",
        message:
          "La conexión con el agente falló a mitad de la respuesta. Reintenta el turno.",
        isRetryable: true,
      }
    }
    return {
      code,
      title: "El agente no pudo responder",
      message:
        "La respuesta se interrumpió. Reintenta el mismo turno; tu mensaje no se duplica.",
      isRetryable: true,
    }
  }

  if (error instanceof ApiError) {
    return describeHttpError(error)
  }

  if (error instanceof TypeError) {
    return {
      code: "NETWORK_ERROR",
      title: "No hay conexión",
      message:
        "No se pudo hablar con el servidor. Revisa tu conexión e inténtalo otra vez.",
      isRetryable: true,
    }
  }

  if (error instanceof Error) {
    return {
      code: error.name || "UNKNOWN",
      title: "No se pudo completar la respuesta",
      message: "Ocurrió un error inesperado. Reintenta el mismo turno.",
      isRetryable: true,
    }
  }

  return {
    code: "UNKNOWN",
    title: "No se pudo completar la respuesta",
    message: "Ocurrió un error inesperado. Reintenta el mismo turno.",
    isRetryable: true,
  }
}

/** Código y estado reales, sin el texto del proveedor ni datos de la cuenta. */
export function agentChatErrorLogLine(error: unknown): string {
  if (error instanceof AgentStreamError) {
    return `agent-chat ${error.code}`
  }
  if (error instanceof ApiError) {
    return `agent-chat HTTP ${error.status} ${error.code ?? "ERROR"}`
  }
  if (error instanceof Error) {
    return `agent-chat ${error.name || "Error"}`
  }
  return "agent-chat UNKNOWN"
}
