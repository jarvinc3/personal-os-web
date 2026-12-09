import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, createElement } from "react"

import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { useAppStore } from "@/src/shared/store/app-store"

type MemoryCardComponent =
  (typeof import("@/src/modules/intelligence/components/agent/chat/agent-memory-proposal-card"))["AgentMemoryProposalCard"]

type FetchStub = (
  input: RequestInfo | URL,
  init?: RequestInit
) => Response | Promise<Response>

const CONFIRM_PATH = "/intelligence/memories/memory-1/confirm"
const DISCARD_PATH = "/intelligence/memories/memory-1/discard"
const LIMIT_MESSAGE =
  "Solo puedes guardar 100 datos; borra alguno antes de confirmar otro."
const PROPOSAL = { id: "memory-1", content: "El café va en Comida" }

let dom: Awaited<ReturnType<typeof installTestDom>>
let AgentMemoryProposalCard: MemoryCardComponent
let queryClient: QueryClient
let supabase: ReturnType<
  (typeof import("@/src/config/supabase/client"))["getSupabaseBrowserClient"]
>
let originalFetch: typeof fetch

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  })
}

function savedMemory(): unknown {
  return {
    data: {
      id: PROPOSAL.id,
      moduleSlug: "finance",
      content: PROPOSAL.content,
      confirmed: true,
      lastUsedAt: null,
      createdAt: "2026-12-08T12:00:00.000Z",
      updatedAt: "2026-12-08T12:00:00.000Z",
    },
  }
}

async function click(element: HTMLElement | null) {
  await act(async () => {
    element?.click()
  })
}

function buttonByText(label: string): HTMLButtonElement | null {
  const buttons = Array.from(
    dom.container.querySelectorAll<HTMLButtonElement>("button")
  )

  return buttons.find((button) => button.textContent?.trim() === label) ?? null
}

async function mountCard(serve: FetchStub) {
  globalThis.fetch = serve as typeof fetch
  // Cada prueba monta la tarjeta desde cero: su estado de decisión no se hereda.
  await dom.render(null)
  await dom.render(
    createElement(
      QueryClientProvider,
      { client: queryClient },
      createElement(AgentMemoryProposalCard, { proposal: PROPOSAL })
    )
  )
}

before(async () => {
  dom = await installTestDom()
  originalFetch = globalThis.fetch
  useAppStore.setState({
    session: { token: "token-1", userId: "user-1", expiresAt: 0 },
  })
  queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  const { getSupabaseBrowserClient } =
    await import("@/src/config/supabase/client")
  supabase = getSupabaseBrowserClient()
  // Base UI decide al cargar si hay navegador: el módulo entra tras el DOM.
  ;({ AgentMemoryProposalCard } =
    await import("@/src/modules/intelligence/components/agent/chat/agent-memory-proposal-card"))
})

after(async () => {
  await supabase.auth.dispose()
  await dom?.cleanup()
  queryClient.clear()
  globalThis.fetch = originalFetch
  useAppStore.setState({ session: null })
})

describe("AgentMemoryProposalCard", () => {
  it("muestra el dato propuesto y las dos decisiones", async () => {
    await mountCard(async () => jsonResponse(savedMemory()))

    await dom.waitForScreen(() => {
      assert.match(dom.container.textContent ?? "", /El café va en Comida/)
      assert.ok(buttonByText("Guardar"))
      assert.ok(buttonByText("Descartar"))
    })
  })

  it("al guardar confirma la propuesta y deja el dato guardado", async () => {
    const requested: string[] = []
    await mountCard(async (input) => {
      requested.push(String(input))
      return jsonResponse(savedMemory())
    })

    await dom.waitForScreen(() => assert.ok(buttonByText("Guardar")))
    await click(buttonByText("Guardar"))

    await dom.waitForScreen(() => {
      assert.match(dom.container.textContent ?? "", /Guardado/)
      assert.match(dom.container.textContent ?? "", /Ajustes › IA/)
      assert.equal(buttonByText("Guardar"), null)
    })
    assert.match(
      requested[0] ?? "",
      /\/intelligence\/memories\/memory-1\/confirm$/
    )
  })

  it("al descartar borra la propuesta y no la guarda", async () => {
    const requested: string[] = []
    await mountCard(async (input) => {
      requested.push(String(input))
      return new Response(null, { status: 204 })
    })

    await dom.waitForScreen(() => assert.ok(buttonByText("Descartar")))
    await click(buttonByText("Descartar"))

    await dom.waitForScreen(() => {
      assert.match(dom.container.textContent ?? "", /Descartado/)
      assert.match(dom.container.textContent ?? "", /No se guardó/)
      assert.equal(buttonByText("Descartar"), null)
    })
    assert.match(
      requested[0] ?? "",
      /\/intelligence\/memories\/memory-1\/discard$/
    )
  })

  it("muestra en español el tope que responde el back", async () => {
    await mountCard(async () =>
      jsonResponse({ message: LIMIT_MESSAGE, code: "CONFLICT" }, 409)
    )

    await dom.waitForScreen(() => assert.ok(buttonByText("Guardar")))
    await click(buttonByText("Guardar"))

    await dom.waitForScreen(() => {
      assert.match(
        dom.container.textContent ?? "",
        /Solo puedes guardar 100 datos/
      )
      assert.ok(buttonByText("Guardar"))
      assert.ok(buttonByText("Descartar"))
    })
  })
})
