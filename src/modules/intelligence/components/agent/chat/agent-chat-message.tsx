"use client"

import { SparklesIcon } from "lucide-react"

import { AgentActionCard } from "@/src/modules/intelligence/components/agent/chat/action-card/agent-action-card"
import { AgentChatActionUndoLines } from "@/src/modules/intelligence/components/agent/chat/action-undo/agent-action-undo-line"
import { AgentQuestion } from "@/src/modules/intelligence/components/agent/chat/question/agent-question"
import { AgentChatMarkdown } from "@/src/modules/intelligence/components/agent/chat/agent-chat-markdown"
import { AgentChatMessageError } from "@/src/modules/intelligence/components/agent/chat/agent-chat-message-error"
import { AgentChatToolLines } from "@/src/modules/intelligence/components/agent/chat/agent-chat-tool-lines"
import { AgentMemoryProposalCard } from "@/src/modules/intelligence/components/memories/agent-memory-proposal-card"
import type { AgentChatUiMessage } from "@/src/modules/intelligence/types/agent-chat.types"
import { Bubble } from "@/src/shared/components/ai-elements/bubble"
import {
  Message,
  MessageAvatar,
  MessageContent,
} from "@/src/shared/components/ai-elements/message"

function TypingDots() {
  return (
    <span className="flex items-center gap-1.5 py-1" aria-hidden>
      <span className="size-1.5 animate-pulse rounded-full bg-muted-foreground/40 [animation-delay:-300ms]" />
      <span className="size-1.5 animate-pulse rounded-full bg-muted-foreground/60 [animation-delay:-150ms]" />
      <span className="size-1.5 animate-pulse rounded-full bg-muted-foreground/80" />
    </span>
  )
}

function AgentAvatar() {
  return (
    <div className="self-start">
      <MessageAvatar className="size-8 bg-success/10 text-success ring-1 ring-success/30">
        <SparklesIcon className="size-4" aria-hidden />
      </MessageAvatar>
    </div>
  )
}

type AgentChatMessageProps = {
  message: AgentChatUiMessage
  /** La vigencia la decide el hilo: solo la última pregunta pendiente se responde. */
  answerableQuestion: boolean
  pending: boolean
  onAnswerQuestion: (input: { questionId: string; answer: string }) => void
  onRetry?: () => void
}

export function AgentChatMessage({
  message,
  answerableQuestion,
  pending,
  onAnswerQuestion,
  onRetry,
}: AgentChatMessageProps) {
  if (message.role === "user") {
    return (
      <Message align="end">
        <MessageContent>
          <Bubble variant="default" align="end">
            <div className="max-w-full rounded-[18px] rounded-br-[6px] bg-neutral-800 px-4 py-2.5 text-[14.5px] leading-relaxed text-neutral-50 shadow-sm dark:bg-neutral-700">
              <p className="wrap-break-word whitespace-pre-wrap">
                {message.content}
              </p>
            </div>
          </Bubble>
        </MessageContent>
      </Message>
    )
  }

  return (
    <Message>
      <AgentAvatar />
      <MessageContent className="gap-2">
        <AgentChatToolLines tools={message.tools} />
        <AgentChatActionUndoLines actions={message.actions} />
        {/* La pregunta es el mensaje visible del turno: el back manda su texto como contenido. */}
        {message.question ? null : (
          <Bubble variant="default">
            <div className="rounded-[18px] rounded-bl-[6px] border border-border bg-card/90 px-4 py-3 text-[14.5px] leading-relaxed shadow-sm backdrop-blur-sm">
              {message.status === "streaming" && !message.content ? (
                <TypingDots />
              ) : (
                <>
                  {message.content ? (
                    <AgentChatMarkdown content={message.content} />
                  ) : null}
                  {message.status === "streaming" && message.content ? (
                    <span
                      className="ml-0.5 inline-block h-3.5 w-1 animate-pulse rounded-full bg-foreground/50 align-middle"
                      aria-hidden
                    />
                  ) : null}
                </>
              )}
            </div>
          </Bubble>
        )}

        {message.question ? (
          <div className="max-w-[85%]">
            <AgentQuestion
              question={message.question}
              answerable={answerableQuestion}
              disabled={pending || message.status === "streaming"}
              onAnswer={onAnswerQuestion}
            />
          </div>
        ) : null}

        {message.actions?.map((action) => (
          <div key={action.actionId} className="max-w-[85%]">
            <AgentActionCard action={action} />
          </div>
        ))}

        {message.memoryProposal ? (
          <div className="max-w-[85%]">
            <AgentMemoryProposalCard proposal={message.memoryProposal} />
          </div>
        ) : null}

        {message.status === "error" ? (
          <AgentChatMessageError
            error={message.error}
            onRetry={message.error?.isRetryable === false ? undefined : onRetry}
          />
        ) : null}

        <span className="sr-only">
          {message.status === "streaming"
            ? "El agente está respondiendo"
            : "Respuesta del agente"}
        </span>
      </MessageContent>
    </Message>
  )
}
