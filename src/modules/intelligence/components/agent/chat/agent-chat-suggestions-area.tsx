"use client"

import { AgentActionCard } from "@/src/modules/intelligence/components/agent/chat/agent-action-card"
import { ViewSuggestionsRow } from "@/src/modules/intelligence/components/suggestions/view-suggestions-row"
import type { AgentBudgetActionView } from "@/src/modules/intelligence/lib/agent/agent-actions"
import type { ViewSuggestion } from "@/src/modules/intelligence/types/view-suggestions.types"

type AgentChatSuggestionsAreaProps = {
  selectedAction: AgentBudgetActionView | null
  pending: boolean
  pendingStatus: string | null
  suggestions: readonly ViewSuggestion[]
  selectedSuggestionId: string | null
  locale: string
  onSelect: (suggestion: ViewSuggestion) => void
  onRequestDismiss: (suggestion: ViewSuggestion) => void
}

export function AgentChatSuggestionsArea({
  selectedAction,
  pending,
  pendingStatus,
  suggestions,
  selectedSuggestionId,
  locale,
  onSelect,
  onRequestDismiss,
}: AgentChatSuggestionsAreaProps) {
  return (
    <div className="flex shrink-0 flex-col gap-1.5 px-3 pb-2">
      {selectedAction ? (
        <AgentActionCard action={selectedAction} compact />
      ) : null}
      <span className="sr-only" aria-live="polite">
        {pending ? (pendingStatus ?? "Pensando…") : ""}
      </span>
      <ViewSuggestionsRow
        suggestions={suggestions}
        variant="overlay"
        locale={locale}
        selectedId={selectedSuggestionId}
        onSelect={onSelect}
        onRequestDismiss={onRequestDismiss}
      />
    </div>
  )
}
