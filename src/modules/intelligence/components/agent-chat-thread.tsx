"use client"

import { ChevronDownIcon } from "lucide-react"
import {
  useCallback,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react"

import { AgentChatMessage } from "@/src/modules/intelligence/components/agent-chat-message"
import {
  PULL_CLOSE_DISTANCE,
  shouldCloseOnPullRelease,
  shouldOfferPullToClose,
  pullHintText,
} from "@/src/modules/intelligence/lib/agent-chat-pull"
import type { AgentChatUiMessage } from "@/src/modules/intelligence/types/agent-chat.types"
import {
  MessageScroller,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
  useMessageScrollerScrollable,
} from "@/src/shared/components/ai-elements/message-scroller"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { cn } from "@/src/shared/lib/utils"
import { SparklesIcon } from "lucide-react"

function ThreadEmptyState({ contextLabel }: { contextLabel: string }) {
  return (
    <Empty className="py-10">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <SparklesIcon />
        </EmptyMedia>
        <EmptyTitle>Pregúntale al agente</EmptyTitle>
        <EmptyDescription>
          Usa el contexto de {contextLabel} para responder con tus datos.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}

function ReleaseToClose({ onClose }: { onClose: () => void }) {
  const scrollable = useMessageScrollerScrollable()
  const startYRef = useRef<number | null>(null)
  const distanceRef = useRef(0)
  const [distance, setDistance] = useState(0)
  const canPull = shouldOfferPullToClose(scrollable)
  const armed = distance >= PULL_CLOSE_DISTANCE

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!canPull) {
      return
    }
    startYRef.current = event.clientY
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = startYRef.current
    if (start === null) {
      return
    }
    const delta = event.clientY - start
    if (delta <= 0) {
      distanceRef.current = 0
      setDistance(0)
      return
    }
    event.preventDefault()
    const next = Math.min(delta, 120)
    distanceRef.current = next
    setDistance(next)
  }

  const finish = () => {
    if (startYRef.current === null) {
      return
    }
    const shouldClose = shouldCloseOnPullRelease(distanceRef.current)
    startYRef.current = null
    distanceRef.current = 0
    setDistance(0)
    if (shouldClose) {
      onClose()
    }
  }

  const handlePointerUp = () => {
    finish()
  }

  const handlePointerCancel = () => {
    startYRef.current = null
    distanceRef.current = 0
    setDistance(0)
  }

  if (!canPull) {
    return null
  }

  return (
    <div
      data-base-ui-swipe-ignore=""
      role="button"
      tabIndex={0}
      aria-label="Tirar hacia abajo para cerrar el chat"
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault()
          onClose()
        }
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      className={cn(
        "flex touch-none flex-col items-center justify-center gap-0.5 py-1 text-[13px] font-semibold text-muted-foreground select-none",
        distance > 0 && "cursor-grabbing",
        distance === 0 && "cursor-grab"
      )}
      style={{ transform: `translateY(${Math.min(distance / 4, 12)}px)` }}
    >
      <ChevronDownIcon
        className={cn(
          "size-4 transition-transform duration-150",
          armed && "rotate-180 text-foreground"
        )}
        aria-hidden
      />
      {pullHintText(distance) ? (
        <span aria-live="polite">{pullHintText(distance)}</span>
      ) : null}
    </div>
  )
}

type AgentChatThreadProps = {
  messages: readonly AgentChatUiMessage[]
  contextLabel: string
  isLoading: boolean
  hasLoadError: boolean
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

  return (
    <>
      <MessageScrollerViewport className="px-4">
        <MessageScrollerContent className="justify-end gap-3 py-3">
          {isLoading ? (
            <div className="flex flex-1 items-center justify-center py-16">
              <Spinner className="size-5" />
            </div>
          ) : hasLoadError ? (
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
          ) : messages.length === 0 ? (
            <ThreadEmptyState contextLabel={contextLabel} />
          ) : (
            messages.map((message) => (
              <MessageScrollerItem
                key={message.id}
                messageId={message.id}
                scrollAnchor={message.role === "user"}
              >
                <AgentChatMessage
                  message={message}
                  onRetry={
                    message.status === "error" &&
                    message.id === retryAssistantId
                      ? onRetryTurn
                      : undefined
                  }
                />
              </MessageScrollerItem>
            ))
          )}
        </MessageScrollerContent>
      </MessageScrollerViewport>
      {pullToClose && isScrollable ? (
        <div className="flex h-10 shrink-0 items-start justify-center">
          {showRelease ? <ReleaseToClose onClose={onClose} /> : null}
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
