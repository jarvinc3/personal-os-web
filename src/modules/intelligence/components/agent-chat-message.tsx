"use client"

import { AlertCircleIcon, RotateCcwIcon, SparklesIcon } from "lucide-react"

import { AgentActionCard } from "@/src/modules/intelligence/components/agent-action-card"
import { AgentChatMarkdown } from "@/src/modules/intelligence/components/agent-chat-markdown"
import type { AgentChatUiMessage } from "@/src/modules/intelligence/types/agent-chat.types"
import { Bubble } from "@/src/shared/components/ai-elements/bubble"
import { Button } from "@/src/shared/components/ui/button"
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
  onRetry?: () => void
}

export function AgentChatMessage({ message, onRetry }: AgentChatMessageProps) {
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

        {message.actions?.map((action) => (
          <div key={action.actionId} className="max-w-[85%]">
            <AgentActionCard action={action} />
          </div>
        ))}

        {message.status === "error" ? (
          <div className="flex max-w-[92%] flex-col gap-2 rounded-2xl border border-destructive/30 bg-destructive/5 px-3 py-2.5">
            <p className="flex items-start gap-1.5 text-xs font-semibold text-destructive">
              <AlertCircleIcon
                className="mt-0.5 size-3.5 shrink-0"
                aria-hidden
              />
              {message.error?.title ?? "No se pudo completar la respuesta"}
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {message.error?.message ??
                "El agente no terminó de responder. Reintenta este turno."}
            </p>
            {onRetry ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-fit"
                onClick={onRetry}
              >
                <RotateCcwIcon />
                Reintentar
              </Button>
            ) : null}
          </div>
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
