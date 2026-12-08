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

type AgentChatHostComponent =
  (typeof import("@/src/modules/intelligence/components/agent/overlay/agent-chat-host"))["AgentChatHost"]
type AgentChatLauncherModule =
  typeof import("@/src/shared/components/agent-chat/agent-chat-launcher")

let dom: Awaited<ReturnType<typeof installTestDom>>
let AgentChatHost: AgentChatHostComponent
let launcherModule: AgentChatLauncherModule
let originalFetch: typeof fetch

before(async () => {
  dom = await installTestDom()
  originalFetch = globalThis.fetch
  // La prueba no depende de red: las consultas del chat fallan y la hoja se
  // pinta igual.
  globalThis.fetch = async () => {
    throw new Error("red deshabilitada en la prueba")
  }
  // El lanzador arrastra un primitivo de Base UI y el host usa `next/dynamic`:
  // los dos deciden al cargar si hay navegador.
  launcherModule =
    await import("@/src/shared/components/agent-chat/agent-chat-launcher")
  ;({ AgentChatHost } =
    await import("@/src/modules/intelligence/components/agent/overlay/agent-chat-host"))
})

after(async () => {
  globalThis.fetch = originalFetch
  await dom?.cleanup()
})

/** El panel puede vivir en el contenedor o en el portal de diálogos del documento. */
function chatDialog() {
  return window.document.querySelector(
    '[role="dialog"][aria-label="Chat con el agente"]'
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
}

function renderChatHost({
  navigations,
  renderKey = 0,
  dockSlot,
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
            { onNavigate: (url: string) => navigations.push(url) },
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
})
