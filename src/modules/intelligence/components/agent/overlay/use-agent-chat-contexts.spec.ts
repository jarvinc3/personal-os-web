import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { createElement } from "react"

import { useAgentChatContexts } from "@/src/modules/intelligence/components/agent/overlay/use-agent-chat-contexts"
import {
  TabBarVisibilityProvider,
  useRegisterTabBarSelection,
  useRegisterTabBarVisible,
  useTabBarVisible,
} from "@/src/shared/context/tab-bar-context"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { TestNextRouter } from "@/src/shared/lib/fixtures/test-next-router"
import {
  SHEET_PICKER_QUERY_KEY,
  SHEET_QUERY_KEY,
} from "@/src/shared/lib/interaction/sheet-navigation"

let dom: Awaited<ReturnType<typeof installTestDom>>

before(async () => {
  dom = await installTestDom()
})

after(async () => {
  await dom?.cleanup()
})

/** Deja el contexto resuelto en el panel: la prueba lo lee, no lo recuerda. */
const ACTIVE_SELECTION = { count: 1, actions: [], onExit: () => {} } as const

function ContextsProbe({
  withTabBar = true,
  selecting = false,
}: {
  withTabBar?: boolean
  selecting?: boolean
}) {
  useRegisterTabBarVisible(withTabBar)
  useRegisterTabBarSelection(selecting ? ACTIVE_SELECTION : null)
  const { showSuggestionsBar } = useAgentChatContexts()
  const tabBarVisible = useTabBarVisible()

  return createElement("p", {
    "data-slot": "contexts",
    "data-tab-bar": String(tabBarVisible),
    "data-show-suggestions": String(showSuggestionsBar),
  })
}

function contextsPanel(): HTMLElement | null {
  return dom.container.querySelector<HTMLElement>('[data-slot="contexts"]')
}

async function renderAt(
  path: string,
  {
    withTabBar = true,
    selecting = false,
  }: { withTabBar?: boolean; selecting?: boolean } = {}
): Promise<void> {
  await dom.render(
    createElement(
      TabBarVisibilityProvider,
      null,
      createElement(
        TestNextRouter,
        // El router de prueba guarda la ruta en estado: la clave lo remonta por ruta.
        { initialPath: path, key: path },
        createElement(ContextsProbe, { withTabBar, selecting })
      )
    )
  )

  await dom.waitForScreen(() => {
    assert.equal(contextsPanel()?.dataset.tabBar, String(withTabBar))
  })
}

describe("useAgentChatContexts", () => {
  it("esconde la barra de sugerencias cuando hay una hoja abierta", async () => {
    await renderAt(`/finance?${SHEET_QUERY_KEY}=probe`)

    assert.equal(contextsPanel()?.dataset.showSuggestions, "false")
  })

  it("esconde la barra de sugerencias cuando hay un selector abierto", async () => {
    await renderAt(`/finance?${SHEET_PICKER_QUERY_KEY}=probe`)

    assert.equal(contextsPanel()?.dataset.showSuggestions, "false")
  })

  it("deja la barra de sugerencias a la vista en la pantalla limpia", async () => {
    await renderAt("/finance")

    assert.equal(contextsPanel()?.dataset.showSuggestions, "true")
  })

  it("esconde la barra de sugerencias mientras hay selección activa y la devuelve al salir", async () => {
    await renderAt("/finance/transactions", { selecting: true })
    await dom.waitForScreen(() => {
      assert.equal(contextsPanel()?.dataset.showSuggestions, "false")
    })

    await renderAt("/finance/transactions", { selecting: false })
    await dom.waitForScreen(() => {
      assert.equal(contextsPanel()?.dataset.showSuggestions, "true")
    })
  })

  it("muestra la barra en escritorio aunque la vista no tenga tab bar", async () => {
    await renderAt("/home", { withTabBar: false })

    assert.equal(contextsPanel()?.dataset.showSuggestions, "true")
  })

  it("muestra la barra en los detalles de Finanzas sin tab bar", async () => {
    await renderAt("/finance/transactions/abc123", { withTabBar: false })

    assert.equal(contextsPanel()?.dataset.showSuggestions, "true")
  })

  it("no muestra la barra en un formulario de alta o edición", async () => {
    await renderAt("/finance/transactions/new")
    assert.equal(contextsPanel()?.dataset.showSuggestions, "false")

    await renderAt("/finance/cards/abc123/edit", { withTabBar: false })
    assert.equal(contextsPanel()?.dataset.showSuggestions, "false")
  })

  it("no muestra la barra en Ajustes", async () => {
    await renderAt("/settings/ai", { withTabBar: false })

    assert.equal(contextsPanel()?.dataset.showSuggestions, "false")
  })

  it("no muestra la barra en la administración de Inteligencia", async () => {
    await renderAt("/intelligence/admin/roles", { withTabBar: false })

    assert.equal(contextsPanel()?.dataset.showSuggestions, "false")
  })
})
