"use client"

import type { ReactNode } from "react"

import { AgentChatMessage } from "@/src/modules/intelligence/components/agent/chat/agent-chat-message"
import { AgentChatReleaseToClose } from "@/src/modules/intelligence/components/agent/chat/agent-chat-release-to-close"
import { AgentChatThreadEmpty } from "@/src/modules/intelligence/components/agent/chat/agent-chat-thread-empty"
import { answerableAgentQuestionId } from "@/src/modules/intelligence/lib/agent/questions/agent-questions"
import { shouldOfferPullToClose } from "@/src/modules/intelligence/lib/agent/agent-chat-pull"
import type { AgentChatUiMessage } from "@/src/modules/intelligence/types/agent-chat.types"
import {
  MessageScroller,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
  useMessageScrollerScrollable,
} from "@/src/shared/components/ai-elements/message-scroller"
import { Spinner } from "@/src/shared/components/ui/spinner"

type AgentChatThreadProps = {
  messages: readonly AgentChatUiMessage[]
  contextLabel: string
  isLoading: boolean
  hasLoadError: boolean
  pending: boolean
  onAnswerQuestion: (input: { questionId: string; answer: string }) => void
  onRetryLoad: () => void
  onRetryTurn: () => void
  retryAssistantId: string | null
  onClose: () => void
  pullToClose: boolean
  footer?: ReactNode
}

function AgentChatThreadBody({
  messages,
  contextLabel,
  isLoading,
  hasLoadError,
  pending,
  onAnswerQuestion,
  onRetryLoad,
  onRetryTurn,
  retryAssistantId,
  onClose,
  pullToClose,
  footer,
}: AgentChatThreadProps) {
  const scrollable = useMessageScrollerScrollable()
  const isScrollable = scrollable.start || scrollable.end
  const showRelease = shouldOfferPullToClose(scrollable)
  const answerableQuestionId = answerableAgentQuestionId(messages)

  let body: ReactNode
  if (isLoading) {
    body = (
      <div className="flex flex-1 items-center justify-center py-16">
        <Spinner className="size-5" />
      </div>
    )
  } else if (hasLoadError) {
    body = (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 py-16 text-center">
        <p className="text-sm text-muted-foreground">
          No se pudo cargar la conversación.
        </p>
        <button
          type="button"
          onClick={onRetryLoad}
          className="rounded-full border border-border px-3 py-1.5 text-sm font-medium"
        >
          Reintentar
        </button>
      </div>
    )
  } else if (messages.length === 0) {
    body = <AgentChatThreadEmpty contextLabel={contextLabel} />
  } else {
    body = messages.map((message) => (
      <MessageScrollerItem
        key={message.id}
        messageId={message.id}
        scrollAnchor={message.role === "user"}
      >
        <AgentChatMessage
          message={message}
          answerableQuestion={
            message.question !== undefined &&
            message.question.id === answerableQuestionId
          }
          pending={pending}
          onAnswerQuestion={onAnswerQuestion}
          onRetry={
            message.status === "error" && message.id === retryAssistantId
              ? onRetryTurn
              : undefined
          }
        />
      </MessageScrollerItem>
    ))
  }

  return (
    <>
      <MessageScrollerViewport className="px-4">
        <MessageScrollerContent className="justify-end gap-3 py-3">
          {body}
        </MessageScrollerContent>
      </MessageScrollerViewport>
      {pullToClose && isScrollable ? (
        <div className="flex h-10 shrink-0 items-start justify-center">
          {showRelease ? <AgentChatReleaseToClose onClose={onClose} /> : null}
        </div>
      ) : null}
      {footer}
    </>
  )
}

export function AgentChatThread(props: AgentChatThreadProps) {
  return (
    <MessageScrollerProvider autoScroll defaultScrollPosition="end">
      <MessageScroller className="min-h-0 flex-1">
        <AgentChatThreadBody {...props} />
      </MessageScroller>
    </MessageScrollerProvider>
  )
}
