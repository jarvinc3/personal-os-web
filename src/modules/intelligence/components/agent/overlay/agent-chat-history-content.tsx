import type { useAgentConversations } from "@/src/modules/intelligence/hooks/agent/use-agent-chat"
import type { AgentConversationSummary } from "@/src/modules/intelligence/types/agent-chat.types"
import { InfiniteListSentinel } from "@/src/shared/components/feedback/infinite-list-sentinel"
import { Alert, AlertDescription } from "@/src/shared/components/ui/alert"
import { Button } from "@/src/shared/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { Skeleton } from "@/src/shared/components/ui/skeleton"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { formatDateTime } from "@/src/shared/lib/format/date-format"
import { cn } from "@/src/shared/lib/utils"
import {
  ChevronRightIcon,
  HistoryIcon,
  MessageSquareTextIcon,
  RotateCcwIcon,
} from "lucide-react"

type AgentChatHistoryContentProps = {
  conversations: ReturnType<typeof useAgentConversations>
  items: AgentConversationSummary[]
  locale: string
  activeConversationId: string | null
  onSelect: (conversation: AgentConversationSummary) => void
}

export function AgentChatHistoryContent({
  conversations,
  items,
  locale,
  activeConversationId,
  onSelect,
}: AgentChatHistoryContentProps) {
  if (conversations.isPending && items.length === 0) {
    return (
      <div className="flex flex-col gap-2" aria-hidden>
        {Array.from({ length: 5 }, (_, index) => (
          <Skeleton key={index} className="h-14 w-full rounded-2xl" />
        ))}
      </div>
    )
  }

  if (conversations.isError && items.length === 0) {
    return (
      <Alert variant="destructive">
        <AlertDescription className="flex flex-col gap-3">
          <span>No se pudieron cargar las conversaciones.</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-fit"
            disabled={conversations.isFetching}
            onClick={() => void conversations.refetch()}
          >
            <RotateCcwIcon />
            Reintentar
          </Button>
        </AlertDescription>
      </Alert>
    )
  }

  if (items.length === 0) {
    return (
      <Empty className="py-8">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <HistoryIcon />
          </EmptyMedia>
          <EmptyTitle>Sin conversaciones guardadas</EmptyTitle>
          <EmptyDescription>
            Tus conversaciones con el agente aparecen aquí.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <div className="flex flex-col gap-1 pb-2">
      {items.map((conversation) => (
        <Item
          key={conversation.id}
          variant="default"
          className={cn(
            conversation.id === activeConversationId &&
              "border-primary/40 ring-2 ring-primary/20"
          )}
          render={
            <button type="button" onClick={() => onSelect(conversation)} />
          }
        >
          <ItemMedia variant="icon">
            <MessageSquareTextIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{conversation.title}</ItemTitle>
            <ItemDescription className="truncate text-xs">
              {formatDateTime(conversation.updatedAt, locale)}
            </ItemDescription>
          </ItemContent>
          <ItemActions>
            <span className="text-sm font-semibold tabular-nums">
              {conversation.messageCount === 1
                ? "1 mensaje"
                : `${conversation.messageCount} mensajes`}
            </span>
            <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" />
          </ItemActions>
        </Item>
      ))}
      <InfiniteListSentinel
        hasNextPage={Boolean(conversations.hasNextPage) && !conversations.error}
        isFetchingNextPage={conversations.isFetchingNextPage}
        onLoadMore={() => void conversations.fetchNextPage()}
      />
      {conversations.error ? (
        <Alert variant="destructive">
          <AlertDescription className="flex flex-col gap-3">
            <span>No se pudieron cargar más conversaciones.</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-fit"
              disabled={conversations.isFetchingNextPage}
              onClick={() => void conversations.fetchNextPage()}
            >
              <RotateCcwIcon />
              Reintentar
            </Button>
          </AlertDescription>
        </Alert>
      ) : null}
    </div>
  )
}
