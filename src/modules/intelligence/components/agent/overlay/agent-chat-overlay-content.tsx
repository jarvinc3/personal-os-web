"use client"

import type { ReactNode } from "react"

import { AgentChatHeader } from "@/src/modules/intelligence/components/agent/chat/agent-chat-header"
import { AgentChatThread } from "@/src/modules/intelligence/components/agent/chat/agent-chat-thread"
import { AgentNotificationActionPanel } from "@/src/modules/intelligence/components/agent/overlay/agent-notification-action-panel"
import type { AgentChatSession } from "@/src/modules/intelligence/hooks/agent/use-agent-chat-session"

type AgentChatOverlayContentProps = {
  session: AgentChatSession
  isMobile: boolean
  composerInDock: boolean
  composer: ReactNode
  suggestionsArea: ReactNode
  onOpenHistory: () => void
  onNewChat: () => void
  onClose: () => void
}

export function AgentChatOverlayContent({
  session,
  isMobile,
  composerInDock,
  composer,
  suggestionsArea,
  onOpenHistory,
  onNewChat,
  onClose,
}: AgentChatOverlayContentProps) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <AgentChatHeader
        contextLabel={session.contextLabel}
        contextEnabled={session.contextEnabled}
        showContextToggle={
          !session.activeConversationId &&
          !session.pending &&
          !session.isLoading
        }
        pending={session.pending}
        onToggleContext={() => session.setContextEnabled((current) => !current)}
        onOpenHistory={onOpenHistory}
        onNewChat={onNewChat}
        onClose={onClose}
      />
      {!isMobile ? (
        <p className="px-4 pb-3.5 text-center text-[12.5px] font-medium text-muted-foreground">
          Esc para cerrar · Ctrl/Cmd+K
        </p>
      ) : null}
      <AgentNotificationActionPanel />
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
        pending={session.pending}
        onAnswerQuestion={session.handleAnswerQuestion}
        onClose={onClose}
        pullToClose={isMobile}
        footer={suggestionsArea}
      />
      {composerInDock ? null : composer}
    </div>
  )
}
