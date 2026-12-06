"use client"

import { useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"

import { AgentChatDesktopShell } from "@/src/modules/intelligence/components/agent/chat/agent-chat-desktop-shell"
import { AgentChatHistorySheet } from "@/src/modules/intelligence/components/agent/overlay/agent-chat-history-sheet"
import { AgentChatMobileShell } from "@/src/modules/intelligence/components/agent/chat/agent-chat-mobile-shell"
import { AgentChatOverlayComposer } from "@/src/modules/intelligence/components/agent/overlay/agent-chat-overlay-composer"
import { AgentChatOverlayContent } from "@/src/modules/intelligence/components/agent/overlay/agent-chat-overlay-content"
import { AgentChatOverlaySuggestions } from "@/src/modules/intelligence/components/agent/overlay/agent-chat-overlay-suggestions"
import { SuggestionDiscardDialog } from "@/src/modules/intelligence/components/suggestions/suggestion-discard-dialog"
import { useAgentChatOverlayActions } from "@/src/modules/intelligence/components/agent/overlay/use-agent-chat-overlay-actions"
import { AGENT_CHAT_HISTORY_PICKER } from "@/src/modules/intelligence/constants/agent-chat"
import { useAgentChatFocusTrap } from "@/src/modules/intelligence/hooks/agent/use-agent-chat-focus-trap"
import { useAgentChatSession } from "@/src/modules/intelligence/hooks/agent/use-agent-chat-session"
import { readAgentBudgetAction } from "@/src/modules/intelligence/lib/agent/agent-actions"
import { agentContextViewLabel } from "@/src/modules/intelligence/lib/agent/agent-chat-context"
import type { AgentInvocationContext } from "@/src/modules/intelligence/types/agent-chat.types"
import type { ViewSuggestion } from "@/src/modules/intelligence/types/view-suggestions.types"
import { useFormatLocale } from "@/src/modules/settings/hooks/use-format-locale"
import { useAgentChatOverlayLayout } from "@/src/modules/intelligence/components/agent/overlay/use-agent-chat-overlay-layout"
import { usePicker } from "@/src/shared/hooks/use-picker"

type AgentChatOverlayProps = {
  conversationId: string | null
  initialContext: AgentInvocationContext
  suggestionId: string | null
  onSuggestionConsumed: () => void
  onSelectConversation: (conversationId: string) => void
  onNewChat: () => void
  onClose: () => void
}

export function AgentChatOverlay({
  conversationId,
  initialContext,
  suggestionId,
  onSuggestionConsumed,
  onSelectConversation,
  onNewChat,
  onClose,
}: AgentChatOverlayProps) {
  const { isMobile, composerSlot, composerInDock, dockOffset } =
    useAgentChatOverlayLayout()
  const locale = useFormatLocale()
  const session = useAgentChatSession({
    conversationId,
    initialContext,
    suggestionId,
    onSuggestionConsumed,
    onSelectConversation,
    onNewChat,
  })
  const history = usePicker<"none" | typeof AGENT_CHAT_HISTORY_PICKER>("none")
  const historyOpen = history.picker === AGENT_CHAT_HISTORY_PICKER
  const [dismissTarget, setDismissTarget] = useState<ViewSuggestion | null>(
    null
  )
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const closeHistory = history.closeHandlerFor(AGENT_CHAT_HISTORY_PICKER)
  const selectedAction = useMemo(() => {
    const action = session.selectedSuggestion?.action
    return action ? readAgentBudgetAction(action) : null
  }, [session.selectedSuggestion])
  const actions = useAgentChatOverlayActions({
    session,
    conversationId,
    closeHistory,
    inputRef,
  })

  useAgentChatFocusTrap({
    isMobile,
    composerSlot,
    secondaryModalOpen: historyOpen || dismissTarget !== null,
    onClose,
    panelRef,
    inputRef,
  })

  function confirmDismiss() {
    if (!dismissTarget) {
      return
    }
    session.dismissSuggestion.mutate(dismissTarget.id, {
      onSuccess: () => setDismissTarget(null),
    })
  }

  const composer = (
    <AgentChatOverlayComposer
      session={session}
      inputRef={inputRef}
      composerInDock={composerInDock}
    />
  )

  const content = (
    <AgentChatOverlayContent
      session={session}
      isMobile={isMobile}
      composerInDock={composerInDock}
      composer={composer}
      suggestionsArea={
        <AgentChatOverlaySuggestions
          session={session}
          locale={locale}
          selectedAction={selectedAction}
          onSelect={actions.handleSelectSuggestion}
          onRequestDismiss={setDismissTarget}
        />
      }
      onOpenHistory={() => history.openPicker(AGENT_CHAT_HISTORY_PICKER)}
      onNewChat={actions.handleNewChat}
      onClose={onClose}
    />
  )

  return (
    <>
      {isMobile ? (
        <AgentChatMobileShell panelRef={panelRef} dockOffset={dockOffset}>
          {content}
        </AgentChatMobileShell>
      ) : (
        <AgentChatDesktopShell onClose={onClose}>
          {content}
        </AgentChatDesktopShell>
      )}

      {composerInDock && composerSlot
        ? createPortal(composer, composerSlot)
        : null}

      <AgentChatHistorySheet
        open={historyOpen}
        onOpenChange={closeHistory}
        activeConversationId={session.activeConversationId}
        onSelect={actions.handleSelectConversation}
        onNewChat={actions.handleNewChat}
      />

      <SuggestionDiscardDialog
        suggestion={dismissTarget}
        viewLabel={agentContextViewLabel(initialContext)}
        pending={session.dismissSuggestion.isPending}
        onCancel={() => setDismissTarget(null)}
        onConfirm={confirmDismiss}
      />
    </>
  )
}
