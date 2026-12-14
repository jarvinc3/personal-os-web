import { API_BASE_URL } from "@/src/config/api-base-url"
import { API_ENDPOINTS } from "@/src/shared/constants/api-endpoints"

/** El dashboard de inteligencia publica el rol de app en `data.role`. */
type IntelligenceDashboardEnvelope = {
  data?: { role?: unknown }
}

function readRole(payload: unknown): string | null {
  if (typeof payload !== "object" || payload === null) {
    return null
  }
  const envelope = payload as IntelligenceDashboardEnvelope
  const role = envelope.data?.role
  return typeof role === "string" ? role : null
}

/**
 * Pide el rol de app al API con el token de la sesión. Un API que rechaza la
 * petición deja el rol en `null`; un fallo de red o un cuerpo ilegible se
 * propagan con contexto.
 */
export async function fetchIntelligenceRole({
  accessToken,
  fetchImpl = fetch,
}: {
  accessToken: string
  fetchImpl?: typeof fetch
}): Promise<string | null> {
  const response = await fetchImpl(
    `${API_BASE_URL}${API_ENDPOINTS.INTELLIGENCE.DASHBOARD}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    }
  )

  if (!response.ok) {
    return null
  }

  try {
    return readRole(await response.json())
  } catch (error) {
    throw new Error("El API no devolvió un rol legible", { cause: error })
  }
}
