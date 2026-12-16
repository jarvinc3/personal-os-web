import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { createElement, useState } from "react"

import { VIEW_SUGGESTIONS_QUERY_KEY } from "@/src/modules/intelligence/hooks/use-view-suggestions"
import { viewSuggestionScopeFromContext } from "@/src/modules/intelligence/lib/suggestions/view-suggestions"
import type { AgentInvocationContext } from "@/src/modules/intelligence/types/agent-chat.types"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { useAppStore } from "@/src/shared/store/app-store"

type SuggestionsHooks =
  typeof import("@/src/modules/intelligence/hooks/agent/use-agent-chat-suggestions")

const PLANNING_CONTEXT: AgentInvocationContext = {
  route: "/finance/planning",
  view: "planning",
}

const BUDGET_ACTION = {
  id: "action-limit",
  actionType: "finance_budget_update_limit",
  targetModule: "finance",
  policy: "CONFIRM_REQUIRED",
  status: "PENDING",
  payload: {
    budgetId: "budget-1",
    categoryName: "Alimentación",
    currency: "DOP",
    spentAmount: "7605.00",
    currentLimit: "6500.00",
    proposedLimit: "9507.00",
    periodStart: "2026-12-01",
    periodEnd: "2026-12-31",
    reason: "Con 9507.00 quedarías en un 80% y saldrías de la alerta.",
  },
}

const USAGE_SUGGESTION = {
  id: "suggestion-usage",
  label: "Alimentación 117%",
  prompt: "¿Cómo voy con el presupuesto de Alimentación este mes?",
  badge: {
    kind: "budget_usage",
    categoryName: "Alimentación",
    percentUsed: 117,
    limit: "6500.00",
    currency: "DOP",
  },
  action: null,
}

const LIMIT_SUGGESTION = {
  id: "suggestion-limit",
  label: "Tope de Alimentación",
  prompt: "¿Qué puedo ajustar para no pasarme del tope de Alimentación?",
  badge: {
    kind: "budget_limit",
    categoryName: "Alimentación",
    percentUsed: 117,
    limit: "6500.00",
    currency: "DOP",
  },
  action: BUDGET_ACTION,
}

let dom: Awaited<ReturnType<typeof installTestDom>>
let hooks: SuggestionsHooks

before(async () => {
  dom = await installTestDom()
  hooks =
    await import("@/src/modules/intelligence/hooks/agent/use-agent-chat-suggestions")
})

after(async () => {
  await dom?.cleanup()
  useAppStore.setState({ session: null })
})

function renderProbe({
  suggestionId,
  suggestions,
  onSuggestionConsumed = () => {},
}: {
  suggestionId: string | null
  suggestions: readonly unknown[]
  onSuggestionConsumed?: () => void
}) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  queryClient.setQueryData(
    [
      ...VIEW_SUGGESTIONS_QUERY_KEY,
      viewSuggestionScopeFromContext(PLANNING_CONTEXT),
    ],
    { suggestions }
  )
  useAppStore.setState({
    session: { token: "token-1", userId: "user-1", expiresAt: 0 },
  })

  function SuggestionsProbe() {
    const [draft, setDraft] = useState("")
    const state = hooks.useAgentChatSuggestions({
      initialContext: PLANNING_CONTEXT,
      suggestionId,
      onSuggestionConsumed,
      draft,
      setDraft,
    })

    return createElement("p", {
      "data-probe": "suggestions",
      "data-selected": state.selectedSuggestionId ?? "",
      "data-draft": draft,
      "data-action": state.selectedSuggestion?.action?.id ?? "",
    })
  }

  return dom.render(
    createElement(
      QueryClientProvider,
      { client: queryClient },
      createElement(SuggestionsProbe)
    )
  )
}

describe("useAgentChatSuggestions", () => {
  it("abre la sugerencia por id como elegida y deja su acción a la vista", async () => {
    const consumed: string[] = []

    await renderProbe({
      suggestionId: LIMIT_SUGGESTION.id,
      suggestions: [USAGE_SUGGESTION, LIMIT_SUGGESTION],
      onSuggestionConsumed: () => consumed.push("consumed"),
    })

    const probe = dom.container.querySelector("[data-probe='suggestions']")
    assert.ok(probe, "la sonda no montó")
    assert.equal(probe.getAttribute("data-selected"), LIMIT_SUGGESTION.id)
    assert.equal(probe.getAttribute("data-draft"), LIMIT_SUGGESTION.prompt)
    assert.equal(probe.getAttribute("data-action"), BUDGET_ACTION.id)
    assert.deepEqual(consumed, ["consumed"])
  })

  it("una sugerencia sin acción queda elegida pero sin tarjeta que confirmar", async () => {
    await renderProbe({
      suggestionId: USAGE_SUGGESTION.id,
      suggestions: [USAGE_SUGGESTION, LIMIT_SUGGESTION],
    })

    const probe = dom.container.querySelector("[data-probe='suggestions']")
    assert.ok(probe, "la sonda no montó")
    assert.equal(probe.getAttribute("data-selected"), USAGE_SUGGESTION.id)
    assert.equal(probe.getAttribute("data-draft"), USAGE_SUGGESTION.prompt)
    assert.equal(probe.getAttribute("data-action"), "")
  })
})
