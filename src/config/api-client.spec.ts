import assert from "node:assert/strict"
import { describe, it } from "node:test"

process.env.NEXT_PUBLIC_API_URL = "http://api.test"
process.env.NEXT_PUBLIC_API_PREFIX = "api"

const { createApiClient } = await import("@/src/config/api-client")

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

type RecordedCall = {
  url: string
  init: RequestInit | undefined
}

function jsonResponse(
  body: unknown,
  status = 200,
  headers: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  })
}

function createFetchStub(responses: readonly (Response | Error)[]) {
  const calls: RecordedCall[] = []
  const fetchImpl = (async (input: RequestInfo | URL, init?: RequestInit) => {
    calls.push({ url: String(input), init })
    const result = responses[Math.min(calls.length - 1, responses.length - 1)]
    if (result instanceof Error) {
      throw result
    }
    return result.clone()
  }) as typeof fetch
  return { fetchImpl, calls }
}

function createClient(responses: readonly (Response | Error)[]) {
  const { fetchImpl, calls } = createFetchStub(responses)
  return {
    client: createApiClient({
      resolveAccessToken: async () => "token-1",
      fetchImpl,
    }),
    calls,
  }
}

function idempotencyKeyOf(call: RecordedCall): string | null {
  return new Headers(call.init?.headers).get("Idempotency-Key")
}

describe("api client idempotency key", () => {
  it("sends an Idempotency-Key on POST, PATCH, DELETE and multipart POST", async () => {
    const { client, calls } = createClient([
      jsonResponse({ data: {} }),
      jsonResponse({ data: {} }),
      jsonResponse({ data: {} }),
      jsonResponse({ data: {} }),
    ])

    await client.apiPost("/finance/accounts", { name: "Efectivo" })
    await client.apiPatch("/finance/accounts/acc-1", { name: "Casa" })
    await client.apiDelete("/finance/accounts/acc-1")
    await client.apiPostForm("/finance/statements", new FormData())

    assert.equal(calls.length, 4)
    const keys = calls.map(idempotencyKeyOf)
    for (const key of keys) {
      assert.match(key ?? "", UUID_PATTERN)
    }
    assert.equal(new Set(keys).size, 4)
  })

  it("sends a DELETE body when the endpoint asks for confirmation", async () => {
    const { client, calls } = createClient([
      jsonResponse({ data: { deleted: true } }),
    ])

    const deletion = await client.apiDeleteWithBody<{ deleted: boolean }>(
      "/intelligence/knowledge/me",
      { confirmed: true }
    )

    assert.deepEqual(deletion, { deleted: true })
    assert.equal(calls.length, 1)
    assert.equal(calls[0].init?.method, "DELETE")
    assert.equal(calls[0].init?.body, JSON.stringify({ confirmed: true }))
    assert.match(idempotencyKeyOf(calls[0]) ?? "", UUID_PATTERN)
  })

  it("omite el cuerpo cuando la llamada no lleva datos", async () => {
    const { client, calls } = createClient([
      jsonResponse({ data: {} }),
      jsonResponse({ data: {} }),
    ])

    await client.apiPost("/finance/accounts/acc-1/close")
    await client.apiPatch("/finance/accounts/acc-1")

    assert.equal(calls.length, 2)
    assert.equal(calls[0].init?.body, undefined)
    assert.equal(calls[1].init?.body, undefined)
    assert.match(idempotencyKeyOf(calls[0]) ?? "", UUID_PATTERN)
    assert.match(idempotencyKeyOf(calls[1]) ?? "", UUID_PATTERN)
  })

  it("does not send the header on GET", async () => {
    const { client, calls } = createClient([jsonResponse({ data: {} })])

    await client.apiGet("/finance/accounts")

    assert.equal(calls.length, 1)
    assert.equal(idempotencyKeyOf(calls[0]), null)
  })

  it("reuses the same key in every retry of one request", async () => {
    const { client, calls } = createClient([
      new TypeError("Failed to fetch"),
      jsonResponse({ data: { ok: true } }),
    ])

    await client.apiPost("/finance/accounts", { name: "Efectivo" })

    assert.equal(calls.length, 2)
    const keys = calls.map(idempotencyKeyOf)
    assert.match(keys[0] ?? "", UUID_PATTERN)
    assert.equal(keys[0], keys[1])
  })

  it("generates a new key for each new call", async () => {
    const { client, calls } = createClient([
      jsonResponse({ data: {} }),
      jsonResponse({ data: {} }),
    ])

    await client.apiPost("/finance/accounts", { name: "Efectivo" })
    await client.apiPost("/finance/accounts", { name: "Efectivo" })

    const keys = calls.map(idempotencyKeyOf)
    assert.equal(calls.length, 2)
    assert.notEqual(keys[0], keys[1])
  })

  it("does not retry a 429 and exposes Retry-After", async () => {
    const { client, calls } = createClient([
      jsonResponse({ message: "Too many requests" }, 429, {
        "Retry-After": "3",
      }),
    ])

    await assert.rejects(
      () => client.apiGet("/intelligence/messages?limit=50"),
      (error: unknown) => {
        assert.ok(error instanceof Error)
        assert.equal((error as { status?: number }).status, 429)
        assert.equal((error as { retryAfterMs?: number }).retryAfterMs, 3_000)
        assert.match(error.message, /Too many requests/)
        return true
      }
    )
    assert.equal(calls.length, 1)
  })

  it("does not retry a 503 or other 5xx", async () => {
    const { client, calls } = createClient([
      jsonResponse({ message: "Service Unavailable" }, 503),
    ])

    await assert.rejects(
      () => client.apiGet("/finance/analytics/summary"),
      (error: unknown) => {
        assert.ok(error instanceof Error)
        assert.equal((error as { status?: number }).status, 503)
        assert.match(error.message, /Service Unavailable/)
        return true
      }
    )
    assert.equal(calls.length, 1)

    const second = createClient([
      jsonResponse({ message: "Internal Server Error" }, 500),
    ])
    await assert.rejects(
      () => second.client.apiGet("/finance/analytics/summary"),
      (error: unknown) => {
        assert.equal((error as { status?: number }).status, 500)
        return true
      }
    )
    assert.equal(second.calls.length, 1)
  })

  it("retries a network or timeout error and then succeeds", async () => {
    const { client, calls } = createClient([
      new TypeError("Failed to fetch"),
      jsonResponse({ data: { ok: true } }),
    ])

    const result = await client.apiGet<{ ok: boolean }>(
      "/finance/analytics/summary"
    )
    assert.deepEqual(result, { ok: true })
    assert.equal(calls.length, 2)
  })

  it("does not retry a 409 and surfaces it as ApiError", async () => {
    const { client, calls } = createClient([
      jsonResponse(
        { message: "Esa Idempotency-Key ya se usó con una petición distinta" },
        409
      ),
    ])

    await assert.rejects(
      () => client.apiPost("/finance/accounts", { name: "Efectivo" }),
      (error: unknown) => {
        assert.ok(error instanceof Error)
        assert.equal((error as { status?: number }).status, 409)
        assert.equal((error as { code?: string }).code, "CONFLICT")
        assert.match(error.message, /ya se usó/)
        return true
      }
    )
    assert.equal(calls.length, 1)
  })
})

describe("apiPostEventStream", () => {
  it("sends the body as a POST and returns the raw stream", async () => {
    const encoder = new TextEncoder()
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(encoder.encode("event: chunk"))
        controller.close()
      },
    })
    const { client, calls } = createClient([
      new Response(stream, {
        status: 200,
        headers: { "Content-Type": "text/event-stream" },
      }),
    ])

    const body = await client.apiPostEventStream(
      "/intelligence/conversations/c-1/messages",
      { content: "hola", stream: true }
    )

    assert.equal(await new Response(body).text(), "event: chunk")
    assert.equal(calls.length, 1)
    assert.equal(calls[0].init?.method, "POST")
    assert.equal(
      calls[0].init?.body,
      JSON.stringify({ content: "hola", stream: true })
    )
    const headers = new Headers(calls[0].init?.headers)
    assert.equal(headers.get("Accept"), "text/event-stream")
    assert.equal(headers.get("Idempotency-Key"), null)
  })

  it("maps a non-2xx response to ApiError", async () => {
    const { client } = createClient([
      jsonResponse(
        { message: "El clientMessageId ya se usó", code: "CONFLICT" },
        409
      ),
    ])

    await assert.rejects(
      client.apiPostEventStream("/intelligence/conversations/c-1/messages", {}),
      (error: unknown) =>
        error instanceof Error &&
        error.name === "ApiError" &&
        (error as { status: number }).status === 409
    )
  })
})
