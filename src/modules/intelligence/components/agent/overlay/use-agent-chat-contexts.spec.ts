import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { createElement } from "react"

import { useAgentChatContexts } from "@/src/modules/intelligence/components/agent/overlay/use-agent-chat-contexts"
import {
  SHEET_PICKER_QUERY_KEY,
  SHEET_QUERY_KEY,
} from "@/src/shared/lib/interaction/sheet-navigation"
import {
  TabBarVisibilityProvider,
  useRegisterTabBarVisible,
} from "@/src/shared/context/tab-bar-context"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { TestNextRouter } from "@/src/shared/lib/fixtures/test-next-router"

type AgentChatContexts = ReturnType<typeof useAgentChatContexts>

const contextsSeen: AgentChatContexts[] = []

let dom: Awaited<ReturnType<typeof installTestDom>>

before(async () => {
  dom = await installTestDom()
})

after(async () => {
  await dom?.cleanup()
})

function ContextsProbe() {
  useRegisterTabBarVisible(true)
  contextsSeen.push(useAgentChatContexts())

  return createElement("p", null, "contexto")
}

async function renderAt(path: string): Promise<AgentChatContexts | null> {
  contextsSeen.length = 0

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

  return contextsSeen.at(-1) ?? null
}

describe("useAgentChatContexts", () => {
  it("esconde la barra de sugerencias cuando hay una hoja abierta", async () => {
    const withSheet = await renderAt(`/finance?${SHEET_QUERY_KEY}=probe`)

    assert.equal(withSheet?.showSuggestionsBar, false)
  })

  it("esconde la barra de sugerencias cuando hay un selector abierto", async () => {
    const withPicker = await renderAt(
      `/finance?${SHEET_PICKER_QUERY_KEY}=probe`
    )

    assert.equal(withPicker?.showSuggestionsBar, false)
  })

  it("deja la barra de sugerencias a la vista en la pantalla limpia", async () => {
    const clean = await renderAt("/finance")

    assert.equal(clean?.showSuggestionsBar, true)
  })
})
