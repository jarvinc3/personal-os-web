"use client"

import { useCallback, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"

import { AgentChatComposer } from "@/src/modules/intelligence/components/agent/agent-chat-composer"
import { AgentChatDesktopShell } from "@/src/modules/intelligence/components/agent/agent-chat-desktop-shell"
import { AgentChatHeader } from "@/src/modules/intelligence/components/agent/agent-chat-header"
import { AgentChatHistorySheet } from "@/src/modules/intelligence/components/agent/agent-chat-history-sheet"
import { AgentChatMobileShell } from "@/src/modules/intelligence/components/agent/agent-chat-mobile-shell"
import { AgentChatSuggestionsArea } from "@/src/modules/intelligence/components/agent/agent-chat-suggestions-area"
import { AgentChatThread } from "@/src/modules/intelligence/components/agent/agent-chat-thread"
import { SuggestionDiscardDialog } from "@/src/modules/intelligence/components/suggestions/suggestion-discard-dialog"
import { AGENT_CHAT_HISTORY_PICKER } from "@/src/modules/intelligence/constants/agent-chat"
import { useAgentChatFocusTrap } from "@/src/modules/intelligence/hooks/use-agent-chat-focus-trap"
import { useAgentChatSession } from "@/src/modules/intelligence/hooks/use-agent-chat-session"
import { readAgentBudgetAction } from "@/src/modules/intelligence/lib/agent/agent-actions"
import { agentContextViewLabel } from "@/src/modules/intelligence/lib/agent/agent-chat-context"
import type {
  AgentConversationSummary,
  AgentInvocationContext,
} from "@/src/modules/intelligence/types/agent-chat.types"
import type { ViewSuggestion } from "@/src/modules/intelligence/types/view-suggestions.types"
import { useFormatLocale } from "@/src/modules/settings/hooks/use-format-locale"
import { useAgentChatLauncher } from "@/src/shared/components/agent-chat/agent-chat-launcher"
import { useTabBarVisible } from "@/src/shared/context/tab-bar-context"
import { useIsMobile } from "@/src/shared/hooks/use-mobile"
import { usePicker } from "@/src/shared/hooks/use-picker"

const DOCK_FALLBACK_HEIGHT = 76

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
  const isMobile = useIsMobile()
  const tabBarVisible = useTabBarVisible()
  const { composerSlot, dockHeight } = useAgentChatLauncher()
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

  const reserveDock = isMobile && tabBarVisible
  const composerInDock = reserveDock && composerSlot !== null
  const dockOffset = reserveDock ? dockHeight || DOCK_FALLBACK_HEIGHT : 0
  const secondaryModalOpen = historyOpen || dismissTarget !== null
  const showContextToggle =
    !session.activeConversationId && !session.pending && !session.isLoading
  const selectedAction = useMemo(() => {
    const action = session.selectedSuggestion?.action
    return action ? readAgentBudgetAction(action) : null
  }, [session.selectedSuggestion])
  const viewLabel = agentContextViewLabel(initialContext)

  useAgentChatFocusTrap({
    isMobile,
    composerSlot,
    secondaryModalOpen,
    onClose,
    panelRef,
    inputRef,
  })

  const handleSelectConversation = useCallback(
    (conversation: AgentConversationSummary) => {
      if (conversation.id === conversationId) {
        history.closeHandlerFor(AGENT_CHAT_HISTORY_PICKER)(false)
        return
      }
      session.handleSelectConversation(conversation)
      history.closeHandlerFor(AGENT_CHAT_HISTORY_PICKER)(false)
    },
    [conversationId, history, session]
  )

  const handleNewChat = useCallback(() => {
    session.handleNewChat()
    history.closeHandlerFor(AGENT_CHAT_HISTORY_PICKER)(false)
  }, [history, session])

  const handleSelectSuggestion = useCallback(
    (suggestion: ViewSuggestion) => {
      session.handleSelectSuggestion(suggestion)
      inputRef.current?.focus()
    },
    [session]
  )

  const confirmDismiss = () => {
    if (!dismissTarget) {
      return
    }
    session.dismissSuggestion.mutate(dismissTarget.id, {
      onSuccess: () => setDismissTarget(null),
    })
  }

  const composer = (
    <AgentChatComposer
      value={session.draft}
      onChange={session.setDraft}
      onSend={session.handleSend}
      pending={session.pending}
      inputRef={inputRef}
      variant={composerInDock ? "dock" : "panel"}
    />
  )

  const suggestionsArea = (
    <AgentChatSuggestionsArea
      selectedAction={selectedAction}
      pending={session.pending}
      pendingStatus={session.pendingStatus}
      suggestions={session.suggestions}
      selectedSuggestionId={session.selectedSuggestionId}
      locale={locale}
      onSelect={handleSelectSuggestion}
      onRequestDismiss={setDismissTarget}
    />
  )

  const content = (
    <div className="flex h-full min-h-0 flex-col">
      <AgentChatHeader
        contextLabel={session.contextLabel}
        contextEnabled={session.contextEnabled}
        showContextToggle={showContextToggle}
        pending={session.pending}
        onToggleContext={() => session.setContextEnabled((current) => !current)}
        onOpenHistory={() => history.openPicker(AGENT_CHAT_HISTORY_PICKER)}
        onNewChat={handleNewChat}
        onClose={onClose}
      />
      {!isMobile ? (
        <p className="px-4 pb-3.5 text-center text-[12.5px] font-medium text-muted-foreground">
          Esc para cerrar · Ctrl/Cmd+K
        </p>
      ) : null}
      <AgentChatThread
        messages={session.messages}
        contextLabel={session.contextLabel}
        isLoading={session.isLoading}
        hasLoadError={
          !session.isLoading &&
          session.messages.length === 0 &&
          (session.conversationQuery.isError || session.latestQuery.isError)
        }
        onRetryLoad={() => {
          void session.conversationQuery.refetch()
          void session.latestQuery.refetch()
        }}
        onRetryTurn={session.handleRetry}
        retryAssistantId={session.retry?.assistantId ?? null}
        onClose={onClose}
        pullToClose={isMobile}
        footer={suggestionsArea}
      />
      {composerInDock ? null : composer}
    </div>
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
        onOpenChange={history.closeHandlerFor(AGENT_CHAT_HISTORY_PICKER)}
        activeConversationId={session.activeConversationId}
        onSelect={handleSelectConversation}
        onNewChat={handleNewChat}
      />

      <SuggestionDiscardDialog
        suggestion={dismissTarget}
        viewLabel={viewLabel}
        pending={session.dismissSuggestion.isPending}
        onCancel={() => setDismissTarget(null)}
        onConfirm={confirmDismiss}
      />
    </>
  )
}
