"use client"

import { AgentChatSuggestionsArea } from "@/src/modules/intelligence/components/agent/chat/agent-chat-suggestions-area"
import type { AgentChatSession } from "@/src/modules/intelligence/hooks/agent/use-agent-chat-session"
import type { AgentBudgetActionView } from "@/src/modules/intelligence/lib/agent/agent-actions"
import type { ViewSuggestion } from "@/src/modules/intelligence/types/view-suggestions.types"

type AgentChatOverlaySuggestionsProps = {
  session: AgentChatSession
  locale: string
  selectedAction: AgentBudgetActionView | null
  onSelect: (suggestion: ViewSuggestion) => void
  onRequestDismiss: (suggestion: ViewSuggestion) => void
}

export function AgentChatOverlaySuggestions({
  session,
  locale,
  selectedAction,
  onSelect,
  onRequestDismiss,
}: AgentChatOverlaySuggestionsProps) {
  return (
    <AgentChatSuggestionsArea
      selectedAction={selectedAction}
      pending={session.pending}
      pendingStatus={session.pendingStatus}
      suggestions={session.suggestions}
      selectedSuggestionId={session.selectedSuggestionId}
      locale={locale}
      onSelect={onSelect}
      onRequestDismiss={onRequestDismiss}
    />
  )
}
