import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { AgentChatSuggestionsArea } from "@/src/modules/intelligence/components/agent/chat/agent-chat-suggestions-area"

type SuggestionsAreaProps = Parameters<typeof AgentChatSuggestionsArea>[0]

function renderArea(props: Partial<SuggestionsAreaProps> = {}): string {
  return renderToStaticMarkup(
    createElement(AgentChatSuggestionsArea, {
      selectedAction: null,
      pending: false,
      pendingStatus: null,
      suggestions: [],
      selectedSuggestionId: null,
      locale: "es-DO",
      onSelect: () => {},
      onRequestDismiss: () => {},
      ...props,
    })
  )
}

describe("AgentChatSuggestionsArea", () => {
  it("anuncia el estado que manda el turno en curso", () => {
    const html = renderArea({
      pending: true,
      pendingStatus: "Revisando tus presupuestos",
    })

    assert.match(html, /Revisando tus presupuestos/)
  })

  it("anuncia un pensamiento genérico cuando el turno no manda estado", () => {
    const html = renderArea({ pending: true })

    assert.match(html, /Pensando…/)
  })

  it("calla el anuncio cuando no hay turno en curso", () => {
    const html = renderArea()

    assert.match(html, /aria-live="polite"/)
    assert.doesNotMatch(html, /Pensando…/)
  })
})
