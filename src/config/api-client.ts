import { openEventStream, sendRequest } from "@/src/config/api-client.request"
import type {
  ApiClientDependencies,
  ApiRequestConfig,
} from "@/src/config/api-client.request"
import { getSupabaseBrowserClient } from "@/src/config/supabase/client"
export { ApiError } from "@/src/config/api-client.utils"
export type {
  ApiClientDependencies,
  ApiRequestConfig,
} from "@/src/config/api-client.request"

const TOKEN_REFRESH_THRESHOLD_SEC = 60

async function resolveSupabaseAccessToken(): Promise<string | null> {
  const supabase = getSupabaseBrowserClient()
  const {
    data: { session },
  } = await supabase.auth.getSession()

  if (!session?.access_token) {
    return null
  }

  const expiresAt = session.expires_at ?? 0
  const nowSec = Math.floor(Date.now() / 1000)

  if (expiresAt - nowSec >= TOKEN_REFRESH_THRESHOLD_SEC) {
    return session.access_token
  }

  const { data, error } = await supabase.auth.refreshSession()
  if (error?.code === "refresh_token_not_found") {
    await supabase.auth.signOut({ scope: "local" })
    return null
  }

  if (error || !data.session?.access_token) {
    return session.access_token
  }

  return data.session.access_token
}

export function createApiClient({
  resolveAccessToken,
  fetchImpl,
}: ApiClientDependencies) {
  const dependencies: ApiClientDependencies = { resolveAccessToken, fetchImpl }

  const apiGet = <T>(
    path: string,
    signal?: AbortSignal,
    config?: ApiRequestConfig
  ) =>
    sendRequest<T>(dependencies, {
      path,
      init: { method: "GET", signal },
      config,
    })

  const apiPost = <T>(
    path: string,
    body?: unknown,
    config?: ApiRequestConfig
  ) =>
    sendRequest<T>(dependencies, {
      path,
      init: { method: "POST", body: body ? JSON.stringify(body) : undefined },
      config,
    })

  const apiPatch = <T>(
    path: string,
    body?: unknown,
    config?: ApiRequestConfig
  ) =>
    sendRequest<T>(dependencies, {
      path,
      init: { method: "PATCH", body: body ? JSON.stringify(body) : undefined },
      config,
    })

  /** DELETE with a confirmation body, for endpoints that require one. */
  const apiDeleteWithBody = <T>(
    path: string,
    body?: unknown,
    config?: ApiRequestConfig
  ) =>
    sendRequest<T>(dependencies, {
      path,
      init: { method: "DELETE", body: body ? JSON.stringify(body) : undefined },
      config,
    })

  const apiDelete = <T>(path: string, config?: ApiRequestConfig) =>
    apiDeleteWithBody<T>(path, undefined, config)

  const apiPostForm = <T>(
    path: string,
    body: FormData,
    config?: ApiRequestConfig
  ) =>
    sendRequest<T>(dependencies, {
      path,
      init: { method: "POST", body },
      config,
    })

  function apiPostEventStream(
    path: string,
    body: unknown,
    signal?: AbortSignal
  ): Promise<ReadableStream<Uint8Array>> {
    return openEventStream(dependencies, { path, body, signal })
  }

  return {
    apiGet,
    apiPost,
    apiPatch,
    apiDelete,
    apiDeleteWithBody,
    apiPostForm,
    apiPostEventStream,
  }
}

const defaultApiClient = createApiClient({
  resolveAccessToken: resolveSupabaseAccessToken,
  fetchImpl: (input, init) => fetch(input, init),
})

export const apiGet = defaultApiClient.apiGet
export const apiPost = defaultApiClient.apiPost
export const apiPatch = defaultApiClient.apiPatch
export const apiDelete = defaultApiClient.apiDelete
export const apiDeleteWithBody = defaultApiClient.apiDeleteWithBody
export const apiPostForm = defaultApiClient.apiPostForm
export const apiPostEventStream = defaultApiClient.apiPostEventStream
