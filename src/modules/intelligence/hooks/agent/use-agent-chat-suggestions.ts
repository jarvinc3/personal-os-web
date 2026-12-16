"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import {
  useDismissViewSuggestion,
  useViewSuggestions,
} from "@/src/modules/intelligence/hooks/use-view-suggestions"
import { viewSuggestionScopeFromContext } from "@/src/modules/intelligence/lib/suggestions/view-suggestions"
import type { AgentInvocationContext } from "@/src/modules/intelligence/types/agent-chat.types"
import type { ViewSuggestion } from "@/src/modules/intelligence/types/view-suggestions.types"

const NO_VIEW_SUGGESTIONS: ViewSuggestion[] = []

type UseAgentChatSuggestionsOptions = {
  initialContext: AgentInvocationContext
  suggestionId: string | null
  onSuggestionConsumed: () => void
  draft: string
  setDraft: (value: string) => void
}

/**
 * Sugerencias de la vista del chat y la sugerencia elegida para precargar su
 * prompt. Tocar una sugerencia no envía nada; solo llena el composer.
 */
export function useAgentChatSuggestions({
  initialContext,
  suggestionId,
  onSuggestionConsumed,
  draft,
  setDraft,
}: UseAgentChatSuggestionsOptions) {
  const scope = useMemo(
    () => viewSuggestionScopeFromContext(initialContext),
    [initialContext]
  )
  const suggestionsQuery = useViewSuggestions(scope, true)
  const dismissSuggestion = useDismissViewSuggestion()
  const suggestions = suggestionsQuery.data?.suggestions ?? NO_VIEW_SUGGESTIONS
  const [selectedSuggestionId, setSelectedSuggestionId] = useState<
    string | null
  >(null)
  const consumedSuggestionRef = useRef<string | null>(null)

  useEffect(() => {
    if (!suggestionId || consumedSuggestionRef.current === suggestionId) {
      return
    }
    if (suggestionsQuery.isPending) {
      return
    }
    const suggestion = suggestions.find((item) => item.id === suggestionId)
    if (suggestion) {
      // La sugerencia llega por la URL y se resuelve cuando carga la query; se
      // marca elegida para que su tarjeta de acción se vea al abrir el overlay.
      setDraft(draft.trim().length > 0 ? draft : suggestion.prompt)
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSelectedSuggestionId(suggestion.id)
      consumedSuggestionRef.current = suggestionId
      onSuggestionConsumed()
      return
    }
    consumedSuggestionRef.current = suggestionId
    onSuggestionConsumed()
  }, [
    draft,
    onSuggestionConsumed,
    setDraft,
    suggestionId,
    suggestions,
    suggestionsQuery.isPending,
  ])

  const selectSuggestion = useCallback(
    (suggestion: ViewSuggestion) => {
      setDraft(suggestion.prompt)
      setSelectedSuggestionId(suggestion.id)
    },
    [setDraft]
  )

  const clearSelection = useCallback(() => {
    setSelectedSuggestionId(null)
  }, [])

  return {
    suggestions,
    selectedSuggestionId,
    selectedSuggestion:
      suggestions.find((item) => item.id === selectedSuggestionId) ?? null,
    dismissSuggestion,
    selectSuggestion,
    clearSelection,
  }
}
