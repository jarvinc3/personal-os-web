import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { createElement } from "react"

import type { AgentInvocationContext } from "@/src/modules/intelligence/types/agent-chat.types"
import { API_ENDPOINTS } from "@/src/shared/constants/api-endpoints"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { useAppStore } from "@/src/shared/store/app-store"

type AgentChatHooks =
  typeof import("@/src/modules/intelligence/hooks/agent/use-agent-chat")

type Session = NonNullable<ReturnType<typeof useAppStore.getState>["session"]>

/** Doble del API del chat: responde a cada consulta y guarda lo que le pidieron. */
type AgentChatApi = {
  serve: (input: RequestInfo | URL) => Response
  requested: string[]
}

const CONVERSATION_ID = "0f5a1b0c-3c9c-4c58-b0e6-9c4b1e2a7d10"
const PLANNING_CONTEXT: AgentInvocationContext = {
  route: "/finance/planning",
  view: "planning",
}

let dom: Awaited<ReturnType<typeof installTestDom>>
let hooks: AgentChatHooks
let queryClient: QueryClient
let supabase: ReturnType<
  (typeof import("@/src/config/supabase/client"))["getSupabaseBrowserClient"]
>
let originalFetch: typeof fetch

function createAgentChatApi(): AgentChatApi {
  const requested: string[] = []

  const serve = (input: RequestInfo | URL): Response => {
    const url = String(input)
    requested.push(url)
    const body = url.includes("/latest")
      ? { data: { conversation: null } }
      : url.includes("/messages")
        ? { data: { items: [], nextCursor: null } }
        : { data: { id: CONVERSATION_ID } }

    return new Response(JSON.stringify(body), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    })
  }

  return { serve, requested }
}

before(async () => {
  dom = await installTestDom()
  originalFetch = globalThis.fetch
  queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  const { getSupabaseBrowserClient } =
    await import("@/src/config/supabase/client")
  supabase = getSupabaseBrowserClient()
  hooks = await import("@/src/modules/intelligence/hooks/agent/use-agent-chat")
})

after(async () => {
  // El cliente de Supabase abre un canal entre pestañas que mantiene vivo el
  // proceso de la prueba: `dispose` lo cierra.
  await supabase.auth.dispose()
  await dom?.cleanup()
  queryClient.clear()
  useAppStore.setState({ session: null })
  globalThis.fetch = originalFetch
})

function signIn(session: Session | null): void {
  useAppStore.setState({ session })
}

function signedInSession(): Session {
  return { token: "token-1", userId: "user-1", expiresAt: 0 }
}

function ConversationProbe({ conversationId }: { conversationId: string }) {
  const conversationQuery = hooks.useAgentConversation(conversationId)

  return createElement("p", {
    "data-probe": "conversation",
    "data-status": conversationQuery.status,
  })
}

function LatestProbe({ context }: { context: AgentInvocationContext | null }) {
  const latestQuery = hooks.useLatestAgentConversation(context, true)

  return createElement("p", {
    "data-probe": "latest",
    "data-status": latestQuery.status,
  })
}

function ListProbe() {
  const conversationsQuery = hooks.useAgentConversations(true)

  return createElement("p", {
    "data-probe": "list",
    "data-status": conversationsQuery.status,
  })
}

/** Monta la sonda contra ese doble del API, que pasa a ser la red de la prueba. */
function renderProbe({
  element,
  api,
}: {
  element: ReturnType<typeof createElement>
  api: AgentChatApi
}) {
  globalThis.fetch = api.serve as typeof fetch
  queryClient.clear()

  return dom.render(
    createElement(QueryClientProvider, { client: queryClient }, element)
  )
}

function probeStatus(probe: string): string | null {
  return (
    dom.container
      .querySelector(`[data-probe="${probe}"]`)
      ?.getAttribute("data-status") ?? null
  )
}

describe("useAgentConversation", () => {
  it("pide la conversación cuando hay sesión e identificador", async () => {
    signIn(signedInSession())
    const api = createAgentChatApi()

    await renderProbe({
      element: createElement(ConversationProbe, {
        conversationId: CONVERSATION_ID,
      }),
      api,
    })
    await dom.waitForScreen(() => {
      assert.equal(probeStatus("conversation"), "success")
    })

    assert.equal(api.requested.length, 1)
    assert.ok(
      api.requested[0]?.endsWith(
        API_ENDPOINTS.INTELLIGENCE.CONVERSATION(CONVERSATION_ID)
      )
    )
  })
})

describe("useLatestAgentConversation", () => {
  it("no pide nada sin contexto aunque haya sesión", async () => {
    signIn(signedInSession())
    const api = createAgentChatApi()

    await renderProbe({
      element: createElement(LatestProbe, { context: null }),
      api,
    })

    assert.equal(probeStatus("latest"), "pending")
    assert.deepEqual(api.requested, [])
  })

  it("pide la última conversación de la vista cuando hay contexto", async () => {
    signIn(signedInSession())
    const api = createAgentChatApi()

    await renderProbe({
      element: createElement(LatestProbe, { context: PLANNING_CONTEXT }),
      api,
    })
    await dom.waitForScreen(() => {
      assert.equal(probeStatus("latest"), "success")
    })

    assert.equal(api.requested.length, 1)
    assert.match(
      api.requested[0] ?? "",
      new RegExp(
        `${API_ENDPOINTS.INTELLIGENCE.CONVERSATION_LATEST}\\?context=[0-9a-f]{64}$`
      )
    )
  })
})

describe("useAgentConversations", () => {
  it("pide la lista cuando hay sesión", async () => {
    signIn(signedInSession())
    const api = createAgentChatApi()

    await renderProbe({ element: createElement(ListProbe), api })
    await dom.waitForScreen(() => {
      assert.equal(probeStatus("list"), "success")
    })

    assert.equal(api.requested.length, 1)
    assert.ok(
      api.requested[0]?.includes(API_ENDPOINTS.INTELLIGENCE.CONVERSATIONS)
    )
  })
})
