import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, createElement } from "react"

import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

type AgentChatHistorySheetModule =
  typeof import("@/src/modules/intelligence/components/agent/overlay/agent-chat-history-sheet")

let sheet: AgentChatHistorySheetModule
let dom: Awaited<ReturnType<typeof installTestDom>>

before(async () => {
  dom = await installTestDom()
  sheet =
    await import("@/src/modules/intelligence/components/agent/overlay/agent-chat-history-sheet")
})

beforeEach(async () => {
  await dom.render(null)
})

after(async () => {
  await dom?.cleanup()
})

describe("AgentChatHistorySheet", () => {
  it("deja Nuevo chat en el pie y quita el menú de tres puntos", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    })
    let newChats = 0

    await dom.render(
      createElement(
        QueryClientProvider,
        { client: queryClient },
        createElement(sheet.AgentChatHistorySheet, {
          open: true,
          onOpenChange: () => {},
          activeConversationId: null,
          onSelect: () => {},
          onNewChat: () => {
            newChats += 1
          },
        })
      )
    )

    const footer = document.querySelector<HTMLElement>(
      "[data-slot='drawer-footer']"
    )
    assert.ok(footer, "falta el pie de la hoja")
    const newChat = Array.from(footer.querySelectorAll("button")).find(
      (button) => (button.textContent ?? "").includes("Nuevo chat")
    )
    assert.ok(newChat, "falta Nuevo chat en el pie")
    assert.equal(
      document.querySelector('button[aria-label="Opciones de conversaciones"]'),
      null
    )
    assert.ok(
      document.querySelector('button[aria-label="Cerrar"]'),
      "falta la X del encabezado"
    )

    await act(async () => {
      newChat.click()
    })
    assert.equal(newChats, 1)
  })
})
