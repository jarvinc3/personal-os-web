import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { createElement } from "react"

import { useAgentChatContexts } from "@/src/modules/intelligence/components/agent/overlay/use-agent-chat-contexts"
import {
  TabBarVisibilityProvider,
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
function ContextsProbe() {
  useRegisterTabBarVisible(true)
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

async function renderAt(path: string): Promise<void> {
  await dom.render(
    createElement(
      TabBarVisibilityProvider,
      null,
      createElement(
        TestNextRouter,
        // El router de prueba guarda la ruta en estado: la clave lo remonta por ruta.
        { initialPath: path, key: path },
        createElement(ContextsProbe)
      )
    )
  )

  await dom.waitForScreen(() => {
    assert.equal(contextsPanel()?.dataset.tabBar, "true")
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
})
