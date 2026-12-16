import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { createElement, useLayoutEffect } from "react"

import { AGENT_CHAT_SHEET_KEY } from "@/src/modules/intelligence/constants/agent-chat"
import {
  TabBarVisibilityProvider,
  useRegisterTabBarVisible,
} from "@/src/shared/context/tab-bar-context"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { TestNextRouter } from "@/src/shared/lib/fixtures/test-next-router"
import { SHEET_QUERY_KEY } from "@/src/shared/lib/interaction/sheet-navigation"
import { useAppStore } from "@/src/shared/store/app-store"

type AgentChatHostComponent =
  (typeof import("@/src/modules/intelligence/components/agent/overlay/agent-chat-host"))["AgentChatHost"]
type AgentChatLauncherModule =
  typeof import("@/src/shared/components/agent-chat/agent-chat-launcher")

type FetchStub = (
  input: RequestInfo | URL,
  init?: RequestInit
) => Response | Promise<Response>

const SUGGESTIONS = [
  {
    id: "suggestion-1",
    label: "¿Cómo voy con Alimentación?",
    prompt: "Ver el detalle",
  },
]

let dom: Awaited<ReturnType<typeof installTestDom>>
let AgentChatHost: AgentChatHostComponent
let launcherModule: AgentChatLauncherModule
let supabase: ReturnType<
  (typeof import("@/src/config/supabase/client"))["getSupabaseBrowserClient"]
>
let originalFetch: typeof fetch
let fetchHandler: FetchStub

const failingFetch: FetchStub = async () => {
  throw new Error("red deshabilitada en la prueba")
}

before(async () => {
  dom = await installTestDom()
  originalFetch = globalThis.fetch
  fetchHandler = failingFetch
  // La prueba no depende de red: las consultas del chat fallan y la hoja se
  // pinta igual.
  globalThis.fetch = (input, init) => fetchHandler(input, init)
  // El lanzador arrastra un primitivo de Base UI y el host usa `next/dynamic`:
  // los dos deciden al cargar si hay navegador.
  launcherModule =
    await import("@/src/shared/components/agent-chat/agent-chat-launcher")
  ;({ AgentChatHost } =
    await import("@/src/modules/intelligence/components/agent/overlay/agent-chat-host"))
  // El cliente de Supabase abre canales y refrescos de token que mantienen vivo
  // el proceso si no se cierran al terminar.
  const { getSupabaseBrowserClient } =
    await import("@/src/config/supabase/client")
  supabase = getSupabaseBrowserClient()
})

after(async () => {
  await supabase.auth.dispose()
  globalThis.fetch = originalFetch
  await dom?.cleanup()
})

function jsonResponse(body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  })
}

/** Doble del API de sugerencias que anota cada petición de la vista. */
function suggestionsFetch(requests: string[]): FetchStub {
  return async (input) => {
    const url = String(input)
    requests.push(url)
    if (url.includes("/intelligence/view-suggestions?")) {
      return jsonResponse({ data: { suggestions: SUGGESTIONS } })
    }
    return failingFetch(input)
  }
}

/** El panel puede vivir en el contenedor o en el portal de diálogos del documento. */
function chatDialog() {
  return window.document.querySelector(
    '[role="dialog"][aria-label="Chat con el agente"]'
  )
}

function suggestionBar(): HTMLElement | null {
  return dom.container.querySelector<HTMLElement>(
    '[data-slot="view-suggestions-bar"]'
  )
}

/** El tab bar móvil presta su hueco para que el composer viva ahí dentro. */
function ChatDock({ slot }: { slot: HTMLElement }) {
  useRegisterTabBarVisible(true)
  const { registerComposerSlot } = launcherModule.useAgentChatLauncher()

  useLayoutEffect(() => {
    registerComposerSlot(slot)
    return () => registerComposerSlot(null)
  }, [registerComposerSlot, slot])

  return null
}

type RenderChatHostOptions = {
  navigations: string[]
  renderKey?: number
  dockSlot?: HTMLElement
  path?: string
}

function renderChatHost({
  navigations,
  renderKey = 0,
  dockSlot,
  path = "/",
}: RenderChatHostOptions) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  return dom.render(
    createElement(
      QueryClientProvider,
      // La clave remonta el router: guarda la ruta en estado entre pruebas.
      { client: queryClient, key: renderKey },
      createElement(
        TabBarVisibilityProvider,
        null,
        createElement(
          launcherModule.AgentChatLauncherProvider,
          null,
          createElement(
            TestNextRouter,
            {
              initialPath: path,
              onNavigate: (url: string) => navigations.push(url),
            },
            createElement(AgentChatHost),
            dockSlot ? createElement(ChatDock, { slot: dockSlot }) : null
          )
        )
      )
    )
  )
}

function setViewportWidth(width: number): void {
  Object.defineProperty(window, "innerWidth", {
    configurable: true,
    value: width,
  })
}

function useTestSession(active: boolean): void {
  useAppStore.setState({
    session: active
      ? { token: "token-1", userId: "user-1", expiresAt: 0 }
      : null,
  })
}

describe("AgentChatHost", () => {
  it("abre la hoja del chat con el atajo del usuario", async () => {
    const navigations: string[] = []

    await renderChatHost({ navigations })

    assert.equal(chatDialog(), null)

    await dom.pressKey({ key: "k", ctrlKey: true })

    await dom.waitForScreen(() => {
      assert.ok(chatDialog(), "la hoja del chat no aparece")
      assert.ok(
        dom.container.querySelector('[aria-label="Cerrar el chat"]'),
        "el overlay real no montó"
      )
    })

    assert.ok(dom.container.querySelector("textarea"))

    const header = dom.container.querySelector("header")
    const headerLabels = Array.from(
      header?.querySelectorAll("[aria-label]") ?? []
    ).map((element) => element.getAttribute("aria-label"))
    assert.deepEqual(headerLabels, [
      "Historial de conversaciones",
      "Quitar contexto",
      "Nuevo chat",
      "Cerrar el chat",
    ])

    assert.ok(
      dom.container.querySelector(
        'textarea[placeholder="Pregúntale al agente…"]'
      ),
      "el composer no muestra el texto del mockup"
    )
    assert.ok(
      dom.container.querySelector('[aria-label="Adjuntar: próximamente"]'),
      "falta el botón de adjuntar deshabilitado"
    )
    assert.ok(
      dom.container.querySelector('[aria-label="Micrófono: próximamente"]'),
      "falta el botón de micrófono deshabilitado"
    )

    const lastNavigation = navigations.at(-1)
    assert.ok(lastNavigation, "la apertura no navegó")
    assert.equal(
      new URL(lastNavigation, "http://localhost").searchParams.get(
        SHEET_QUERY_KEY
      ),
      AGENT_CHAT_SHEET_KEY
    )
  })

  it("solo abre el chat con el atajo del agente", async () => {
    await renderChatHost({ navigations: [], renderKey: 1 })

    await dom.pressKey({ key: "k" })
    assert.equal(chatDialog(), null)

    await dom.pressKey({ key: "a", ctrlKey: true })
    assert.equal(chatDialog(), null)
  })

  it("en escritorio pinta el panel con el recordatorio de atajos", async () => {
    setViewportWidth(1280)
    await renderChatHost({ navigations: [], renderKey: 2 })

    await dom.pressKey({ key: "k", ctrlKey: true })
    await dom.waitForScreen(() => {
      assert.ok(chatDialog(), "el panel de escritorio no aparece")
      assert.match(window.document.body.textContent ?? "", /Esc para cerrar/)
    })

    setViewportWidth(390)
  })

  it("monta el composer en el hueco del tab bar móvil", async () => {
    const dockSlot = window.document.createElement("div")
    window.document.body.appendChild(dockSlot)

    await renderChatHost({ navigations: [], renderKey: 3, dockSlot })
    await dom.pressKey({ key: "k", ctrlKey: true })

    await dom.waitForScreen(() => {
      assert.ok(chatDialog(), "la hoja del chat no aparece")
      assert.ok(
        dockSlot.querySelector("textarea"),
        "el composer no se montó en el hueco del tab bar"
      )
    })
    assert.equal(dom.container.querySelector("textarea"), null)

    dockSlot.remove()
  })

  it("pinta la fila de sugerencias en una vista principal sin tab bar", async () => {
    const requests: string[] = []
    fetchHandler = suggestionsFetch(requests)
    useTestSession(true)

    try {
      await renderChatHost({
        navigations: [],
        renderKey: 4,
        path: "/home",
      })
      await dom.waitForScreen(() => {
        assert.ok(suggestionBar(), "la fila de sugerencias no aparece")
      })

      const bar = suggestionBar()
      assert.equal(bar?.dataset.placement, "bottom")
      assert.match(bar?.className ?? "", /md:static/)
      assert.ok(
        requests.some((url) => url.includes("/intelligence/view-suggestions?"))
      )
    } finally {
      useTestSession(false)
      fetchHandler = failingFetch
    }
  })

  it("no pide ni pinta sugerencias en formularios, Ajustes ni administración", async () => {
    const requests: string[] = []
    fetchHandler = suggestionsFetch(requests)
    useTestSession(true)

    try {
      const excludedPaths = [
        "/finance/transactions/new",
        "/settings/ai",
        "/intelligence/admin/roles",
      ]
      for (const [index, path] of excludedPaths.entries()) {
        await renderChatHost({
          navigations: [],
          renderKey: 5 + index,
          path,
        })
        await dom.waitForScreen(() => {})
        assert.equal(suggestionBar(), null, `${path} pinta la fila`)
      }
      assert.deepEqual(requests, [])
    } finally {
      useTestSession(false)
      fetchHandler = failingFetch
    }
  })

  it("oculta la fila mientras hay una hoja abierta", async () => {
    const requests: string[] = []
    fetchHandler = suggestionsFetch(requests)
    useTestSession(true)

    try {
      await renderChatHost({
        navigations: [],
        renderKey: 9,
        path: `/home?${SHEET_QUERY_KEY}=transaction-options-sheet`,
      })
      await dom.waitForScreen(() => {})
      assert.equal(suggestionBar(), null)
      assert.deepEqual(requests, [])
    } finally {
      useTestSession(false)
      fetchHandler = failingFetch
    }
  })
})
