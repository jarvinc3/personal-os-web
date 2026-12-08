import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { authEvents } from "@/src/shared/events/auth-events"

process.env.NEXT_PUBLIC_API_URL = "http://api.test"
process.env.NEXT_PUBLIC_API_PREFIX = "api"

const { openEventStream, readAuthHeaders, sendRequest } =
  await import("@/src/config/api-client.request")
const { ApiError } = await import("@/src/config/api-client.utils")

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

function createDependencies(responses: readonly (Response | Error)[]) {
  const calls: RecordedCall[] = []
  const fetchImpl = (async (input: RequestInfo | URL, init?: RequestInit) => {
    calls.push({ url: String(input), init })
    const response = responses[Math.min(calls.length - 1, responses.length - 1)]
    if (response instanceof Error) {
      throw response
    }
    return response.clone()
  }) as typeof fetch

  return {
    dependencies: { resolveAccessToken: async () => "token-1", fetchImpl },
    calls,
  }
}

async function withDevelopment<T>(run: () => Promise<T>): Promise<T> {
  const previous = process.env.NODE_ENV
  process.env.NODE_ENV = "development"
  try {
    return await run()
  } finally {
    process.env.NODE_ENV = previous
  }
}

describe("readAuthHeaders", () => {
  it("no manda cabecera de autorización sin sesión", async () => {
    assert.deepEqual(await readAuthHeaders(async () => null), {})
  })

  it("manda el token de la sesión como Bearer", async () => {
    assert.deepEqual(await readAuthHeaders(async () => "token-1"), {
      Authorization: "Bearer token-1",
    })
  })
})

describe("sendRequest", () => {
  it("devuelve el cuerpo cuando la respuesta no viene en un envelope", async () => {
    const { dependencies } = createDependencies([jsonResponse({ ok: true })])

    const body = await sendRequest(dependencies, { path: "/finance/accounts" })

    assert.deepEqual(body, { ok: true })
  })

  it("no espera cuerpo cuando la respuesta es 204", async () => {
    const { dependencies, calls } = createDependencies([
      new Response(null, { status: 204 }),
    ])

    const body = await sendRequest(dependencies, {
      path: "/finance/accounts/acc-1",
      init: { method: "DELETE" },
    })

    assert.equal(body, undefined)
    assert.equal(calls.length, 1)
  })

  it("usa GET cuando la petición no trae método ni configuración", async () => {
    const { dependencies, calls } = createDependencies([
      jsonResponse({ data: { accounts: [] } }),
    ])

    await sendRequest(dependencies, { path: "/finance/accounts" })

    const headers = new Headers(calls[0].init?.headers)
    assert.equal(calls[0].url, "http://api.test/api/finance/accounts")
    assert.equal(calls[0].init?.method, undefined)
    assert.equal(headers.get("Idempotency-Key"), null)
    assert.equal(headers.get("Content-Type"), "application/json")
    assert.equal(headers.get("Authorization"), "Bearer token-1")
  })

  it("avisa del 401 cuando la llamada no lo silencia", async () => {
    const { dependencies } = createDependencies([
      jsonResponse({ message: "Sesión expirada" }, 401),
    ])
    let notified = 0
    const unsubscribe = authEvents.onUnauthorized(() => {
      notified += 1
    })

    try {
      await assert.rejects(
        sendRequest(dependencies, { path: "/finance/accounts" }),
        (error: unknown) => error instanceof ApiError && error.status === 401
      )
    } finally {
      unsubscribe()
    }

    assert.equal(notified, 1)
  })

  it("no avisa del 401 cuando la llamada pide silenciarlo", async () => {
    const { dependencies } = createDependencies([
      jsonResponse({ message: "Sesión expirada" }, 401),
    ])
    let notified = 0
    const unsubscribe = authEvents.onUnauthorized(() => {
      notified += 1
    })

    try {
      await assert.rejects(
        sendRequest(dependencies, {
          path: "/notifications/push-tokens",
          config: { suppressUnauthorizedEvent: true },
        }),
        (error: unknown) => error instanceof ApiError && error.status === 401
      )
    } finally {
      unsubscribe()
    }

    assert.equal(notified, 0)
  })

  it("deja de reintentar después de dos intentos con el servidor caído", async () => {
    const { dependencies, calls } = createDependencies([
      new TypeError("Failed to fetch"),
      new TypeError("Failed to fetch"),
      new TypeError("Failed to fetch"),
    ])

    await assert.rejects(
      sendRequest(dependencies, {
        path: "/finance/accounts",
        init: { method: "GET" },
      }),
      TypeError
    )

    assert.equal(calls.length, 3)
  })

  it("deja pasar el error del API sin reintentarlo", async () => {
    const { dependencies, calls } = createDependencies([
      jsonResponse({ message: "El recurso no existe" }, 404),
    ])

    await assert.rejects(
      sendRequest(dependencies, { path: "/finance/accounts/acc-x" }),
      (error: unknown) => error instanceof ApiError && error.status === 404
    )

    assert.equal(calls.length, 1)
  })

  it("registra el requestId del envelope en desarrollo", async () => {
    const { dependencies } = createDependencies([
      jsonResponse({
        data: { accounts: [] },
        meta: { requestId: "req-1", path: "/finance/accounts" },
      }),
    ])
    const logged: unknown[][] = []
    const originalDebug = console.debug
    console.debug = (...args: unknown[]) => {
      logged.push(args)
    }

    try {
      await withDevelopment(() =>
        sendRequest(dependencies, { path: "/finance/accounts" })
      )
    } finally {
      console.debug = originalDebug
    }

    assert.equal(logged.length, 1)
    assert.match(logged[0].join(" "), /finance\/accounts/)
    assert.match(logged[0].join(" "), /req-1/)
  })

  it("no registra nada fuera de desarrollo", async () => {
    const { dependencies } = createDependencies([
      jsonResponse({ data: {}, meta: { requestId: "req-2" } }),
    ])
    const logged: unknown[][] = []
    const originalDebug = console.debug
    console.debug = (...args: unknown[]) => {
      logged.push(args)
    }

    try {
      await sendRequest(dependencies, { path: "/finance/accounts" })
    } finally {
      console.debug = originalDebug
    }

    assert.equal(logged.length, 0)
  })
})

describe("openEventStream", () => {
  it("avisa del 401 del stream", async () => {
    const { dependencies } = createDependencies([
      jsonResponse({ message: "Sesión expirada" }, 401),
    ])
    let notified = 0
    const unsubscribe = authEvents.onUnauthorized(() => {
      notified += 1
    })

    try {
      await assert.rejects(
        openEventStream(dependencies, {
          path: "/intelligence/conversations/c-1/messages",
          body: { content: "hola" },
        }),
        (error: unknown) => error instanceof ApiError && error.status === 401
      )
    } finally {
      unsubscribe()
    }

    assert.equal(notified, 1)
  })

  it("falla cuando la respuesta no trae cuerpo que leer", async () => {
    const { dependencies } = createDependencies([
      new Response(null, { status: 200 }),
    ])

    await assert.rejects(
      openEventStream(dependencies, {
        path: "/intelligence/conversations/c-1/messages",
        body: { content: "hola" },
      }),
      (error: unknown) =>
        error instanceof ApiError && error.code === "STREAM_UNAVAILABLE"
    )
  })
})
