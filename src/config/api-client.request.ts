import {
  ApiError,
  isApiEnvelope,
  isTransientError,
  mapStatusToError,
  parseRetryAfterHeader,
  sleep,
} from "@/src/config/api-client.utils"
import type { ApiErrorBody } from "@/src/config/api-client.utils"
import { authEvents } from "@/src/shared/events/auth-events"
import { API_BASE_URL } from "@/src/shared/constants/api-endpoints"
import {
  logApiError,
  logApiRequest,
} from "@/src/shared/lib/feedback/log-api-error"

export type ApiEnvelope<T> = {
  data: T
  meta?: {
    timestamp?: string
    path?: string
    requestId?: string
  }
}

export type ApiRequestConfig = {
  suppressUnauthorizedEvent?: boolean
}

export type ApiClientDependencies = {
  resolveAccessToken: () => Promise<string | null>
  fetchImpl: typeof fetch
}

const MAX_RETRIES = 2
const RETRY_BASE_MS = 500
const IDEMPOTENCY_KEY_HEADER = "Idempotency-Key"
const IDEMPOTENT_METHODS: ReadonlySet<string> = new Set([
  "POST",
  "PATCH",
  "DELETE",
])

export type RequestAttempt = {
  path: string
  init?: RequestInit
  config?: ApiRequestConfig
  attempt?: number
  idempotencyKey?: string
}

export type EventStreamRequest = {
  path: string
  body: unknown
  signal?: AbortSignal
}

export async function readAuthHeaders(
  resolveAccessToken: () => Promise<string | null>
): Promise<{ Authorization?: string }> {
  const accessToken = await resolveAccessToken()

  if (!accessToken) {
    return {}
  }

  return {
    Authorization: `Bearer ${accessToken}`,
  }
}

async function buildRequestHeaders({
  init,
  authorization,
  idempotencyKey,
}: {
  init?: RequestInit
  authorization?: string
  idempotencyKey?: string
}): Promise<Headers> {
  const headers = new Headers(init?.headers)
  const isFormData =
    typeof FormData !== "undefined" && init?.body instanceof FormData

  if (!isFormData) {
    headers.set("Content-Type", "application/json")
  }

  if (authorization) {
    headers.set("Authorization", authorization)
  }

  if (idempotencyKey) {
    headers.set(IDEMPOTENCY_KEY_HEADER, idempotencyKey)
  }

  return headers
}

/** Convierte una respuesta de error del API en `ApiError` y avisa del 401. */
async function throwForFailedResponse({
  response,
  path,
  suppressUnauthorizedEvent,
}: {
  response: Response
  path: string
  suppressUnauthorizedEvent?: boolean
}): Promise<never> {
  const errorBody = (await response.json().catch(() => ({}))) as ApiErrorBody
  const apiError = mapStatusToError(
    response.status,
    errorBody,
    path,
    parseRetryAfterHeader(response.headers.get("Retry-After"))
  )
  logApiError(apiError, path)

  if (response.status === 401 && !suppressUnauthorizedEvent) {
    authEvents.emitUnauthorized()
  }

  throw apiError
}

async function readResponseBody<T>(
  response: Response,
  path: string
): Promise<T> {
  if (response.status === 204) {
    return undefined as T
  }

  const body = await response.json()

  if (isApiEnvelope<T>(body)) {
    const envelope = body as ApiEnvelope<T>
    if (process.env.NODE_ENV === "development" && envelope.meta?.requestId) {
      logApiRequest(path, envelope.meta.requestId)
    }
    return envelope.data
  }

  return body as T
}

export async function sendRequest<T>(
  dependencies: ApiClientDependencies,
  request: RequestAttempt
): Promise<T> {
  const { path, init, config } = request
  const attempt = request.attempt ?? 0
  const method = init?.method ?? "GET"
  const requestKey =
    request.idempotencyKey ??
    (IDEMPOTENT_METHODS.has(method) ? crypto.randomUUID() : undefined)

  try {
    const authHeaders = await readAuthHeaders(dependencies.resolveAccessToken)
    const headers = await buildRequestHeaders({
      init,
      authorization: authHeaders.Authorization,
      idempotencyKey: requestKey,
    })

    const response = await dependencies.fetchImpl(`${API_BASE_URL}${path}`, {
      ...init,
      headers,
    })

    if (!response.ok) {
      return throwForFailedResponse({
        response,
        path,
        suppressUnauthorizedEvent: config?.suppressUnauthorizedEvent,
      })
    }

    return readResponseBody<T>(response, path)
  } catch (error) {
    if (!(error instanceof ApiError)) {
      logApiError(error, path)
    }

    if (isTransientError(error) && attempt < MAX_RETRIES) {
      await sleep(RETRY_BASE_MS * 2 ** attempt)
      return sendRequest<T>(dependencies, {
        ...request,
        attempt: attempt + 1,
        idempotencyKey: requestKey,
      })
    }

    throw error
  }
}

/**
 * POST que devuelve el cuerpo SSE sin esperar a que termine. No reintenta: un
 * reintento automático después de recibir trozos duplicaría la respuesta. El
 * turno se protege con el `clientMessageId` del cuerpo.
 */
export async function openEventStream(
  dependencies: ApiClientDependencies,
  { path, body, signal }: EventStreamRequest
): Promise<ReadableStream<Uint8Array>> {
  const authHeaders = await readAuthHeaders(dependencies.resolveAccessToken)
  const headers = new Headers({
    "Content-Type": "application/json",
    Accept: "text/event-stream",
  })
  if (authHeaders.Authorization) {
    headers.set("Authorization", authHeaders.Authorization)
  }

  const response = await dependencies.fetchImpl(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
    signal,
  })

  if (!response.ok) {
    const errorBody = (await response.json().catch(() => ({}))) as ApiErrorBody
    const apiError = mapStatusToError(
      response.status,
      errorBody,
      path,
      parseRetryAfterHeader(response.headers.get("Retry-After"))
    )
    logApiError(apiError, path)
    if (response.status === 401) {
      authEvents.emitUnauthorized()
    }
    throw apiError
  }

  if (!response.body) {
    throw new ApiError(
      500,
      "La respuesta del agente no se puede leer",
      "STREAM_UNAVAILABLE",
      undefined,
      path
    )
  }

  return response.body
}
