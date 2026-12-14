import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { fetchIntelligenceRole } from "./architecture-api.ts"

type RecordedRequest = {
  url: string
  headers: Record<string, string>
}

function responseWith({
  status = 200,
  body,
}: {
  status?: number
  body: unknown
}): Response {
  return new Response(typeof body === "string" ? body : JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  })
}

function recordingFetch(response: Response, requests: RecordedRequest[]) {
  return (async (input: string | URL | Request, init?: RequestInit) => {
    requests.push({
      url: String(input),
      headers: (init?.headers ?? {}) as Record<string, string>,
    })
    return response
  }) as typeof fetch
}

describe("fetchIntelligenceRole", () => {
  it("lee el rol del envelope del API con el token de la sesión", async () => {
    const requests: RecordedRequest[] = []
    const role = await fetchIntelligenceRole({
      accessToken: "token-123",
      fetchImpl: recordingFetch(
        responseWith({ body: { data: { role: "ADMIN" }, meta: {} } }),
        requests
      ),
    })

    assert.equal(role, "ADMIN")
    assert.match(requests[0].url, /\/intelligence$/)
    assert.equal(requests[0].headers.Authorization, "Bearer token-123")
  })

  it("devuelve null cuando el API rechaza la petición", async () => {
    const role = await fetchIntelligenceRole({
      accessToken: "token-123",
      fetchImpl: (async () =>
        responseWith({ status: 403, body: {} })) as typeof fetch,
    })

    assert.equal(role, null)
  })

  it("devuelve null si el envelope no publica un rol de texto", async () => {
    const role = await fetchIntelligenceRole({
      accessToken: "token-123",
      fetchImpl: (async () =>
        responseWith({ body: { data: {} } })) as typeof fetch,
    })

    assert.equal(role, null)
  })

  it("propaga con contexto un cuerpo ilegible", async () => {
    await assert.rejects(
      fetchIntelligenceRole({
        accessToken: "token-123",
        fetchImpl: (async () =>
          ({
            ok: true,
            json: () => Promise.reject(new Error("boom")),
          }) as unknown as Response) as typeof fetch,
      }),
      /no devolvió un rol legible/
    )
  })
})
