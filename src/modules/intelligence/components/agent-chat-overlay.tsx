"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"

import { AgentActionCard } from "@/src/modules/intelligence/components/agent-action-card"
import { AgentChatComposer } from "@/src/modules/intelligence/components/agent-chat-composer"
import { AgentChatHeader } from "@/src/modules/intelligence/components/agent-chat-header"
import { AgentChatHistorySheet } from "@/src/modules/intelligence/components/agent-chat-history-sheet"
import { AgentChatThread } from "@/src/modules/intelligence/components/agent-chat-thread"
import { SuggestionDiscardDialog } from "@/src/modules/intelligence/components/suggestion-discard-dialog"
import { ViewSuggestionsRow } from "@/src/modules/intelligence/components/view-suggestions-row"
import { AGENT_CHAT_HISTORY_PICKER } from "@/src/modules/intelligence/constants/agent-chat"
import { useAgentChatSession } from "@/src/modules/intelligence/hooks/use-agent-chat-session"
import { readAgentBudgetAction } from "@/src/modules/intelligence/lib/agent-actions"
import { agentContextViewLabel } from "@/src/modules/intelligence/lib/agent-chat-context"
import type {
  AgentConversationSummary,
  AgentInvocationContext,
} from "@/src/modules/intelligence/types/agent-chat.types"
import type { ViewSuggestion } from "@/src/modules/intelligence/types/view-suggestions.types"
import { useFormatLocale } from "@/src/modules/settings/hooks/use-format-locale"
import { useAgentChatLauncher } from "@/src/shared/components/agent-chat/agent-chat-launcher"
import { Dialog, DialogContent } from "@/src/shared/components/ui/dialog"
import { useTabBarVisible } from "@/src/shared/context/tab-bar-context"
import { useIsMobile } from "@/src/shared/hooks/use-mobile"
import { usePicker } from "@/src/shared/hooks/use-picker"

const DOCK_FALLBACK_HEIGHT = 76

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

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

  useEffect(() => {
    const frame = requestAnimationFrame(() => inputRef.current?.focus())
    return () => cancelAnimationFrame(frame)
  }, [])

  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = previous
    }
  }, [])

  useEffect(() => {
    if (!isMobile) {
      return
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (secondaryModalOpen) {
        return
      }
      if (event.key === "Escape") {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key !== "Tab") {
        return
      }
      const containers = [panelRef.current, composerSlot].filter(
        (element): element is HTMLElement => element !== null
      )
      const focusables = containers.flatMap((container) =>
        Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
      )
      if (focusables.length === 0) {
        return
      }
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [composerSlot, isMobile, onClose, secondaryModalOpen])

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

  const footer = (
    <div className="flex shrink-0 flex-col gap-1.5 px-3 pb-2">
      {selectedAction ? (
        <AgentActionCard action={selectedAction} compact />
      ) : null}
      <span className="sr-only" aria-live="polite">
        {session.pending ? (session.pendingStatus ?? "Pensando…") : ""}
      </span>
      <ViewSuggestionsRow
        suggestions={session.suggestions}
        variant="overlay"
        locale={locale}
        selectedId={session.selectedSuggestionId}
        onSelect={handleSelectSuggestion}
        onRequestDismiss={setDismissTarget}
      />
    </div>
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
        footer={footer}
      />
      {composerInDock ? null : composer}
    </div>
  )

  return (
    <>
      {isMobile ? (
        <>
          <div
            className="agent-chat-backdrop fixed inset-0 z-[70] bg-background/50 backdrop-blur-xl motion-reduce:backdrop-blur-none"
            aria-hidden
          />
          <div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Chat con el agente"
            className="agent-chat-panel fixed inset-x-0 top-0 z-[71] flex flex-col overflow-hidden motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in motion-safe:slide-in-from-bottom-1"
            style={{ bottom: dockOffset }}
          >
            {content}
          </div>
        </>
      ) : (
        <Dialog
          open
          disablePointerDismissal
          onOpenChange={(open) => {
            if (!open) {
              onClose()
            }
          }}
        >
          <DialogContent
            showCloseButton={false}
            aria-label="Chat con el agente"
            className="agent-chat-panel h-[calc(100dvh-4.5rem)] w-full max-w-[720px] gap-0 overflow-hidden rounded-3xl border-border bg-popover/80 p-0 shadow-2xl backdrop-blur-xl sm:max-w-[720px]"
          >
            {content}
          </DialogContent>
        </Dialog>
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
