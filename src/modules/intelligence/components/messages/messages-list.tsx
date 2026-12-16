"use client"

import type { AiEmailMessageSummary } from "@/src/modules/intelligence/types/intelligence.types"
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/src/shared/components/ui/alert"
import { Button } from "@/src/shared/components/ui/button"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemMedia,
  ItemTitle,
  ItemValue,
} from "@/src/shared/components/ui/item"
import { InfiniteListSentinel } from "@/src/shared/components/feedback/infinite-list-sentinel"
import { RowActionSurface } from "@/src/shared/components/lists/row-actions"
import { formatDateTime } from "@/src/shared/lib/format/date-format"
import { AlertCircle, ChevronRightIcon, Mail, RefreshCw } from "lucide-react"

import { buildMessageActions } from "./message-actions"

type MessagesListProps = {
  messages: readonly AiEmailMessageSummary[]
  formatLocale: string
  onOpenMessage: (messageId: string) => void
  pagination: {
    hasNextPage: boolean
    isFetchingNextPage: boolean
    loadMore: () => void
    isError: boolean
    retryPage: () => void
  }
}

export function MessagesList({
  messages,
  formatLocale,
  onOpenMessage,
  pagination,
}: MessagesListProps) {
  return (
    <>
      {messages.map((message) => (
        <RowActionSurface
          key={message.id}
          actions={buildMessageActions({
            messageId: message.id,
            onOpen: onOpenMessage,
          })}
        >
          <Item
            variant="default"
            render={
              <button type="button" onClick={() => onOpenMessage(message.id)} />
            }
          >
            <ItemMedia variant="icon">
              <Mail />
            </ItemMedia>
            <ItemContent>
              <ItemTitle className="line-clamp-2 break-words">
                {message.subject}
              </ItemTitle>
            </ItemContent>
            <ItemActions>
              <ItemValue className="max-w-[45vw] truncate text-xs md:max-w-[18rem] md:text-right">
                {`${message.fromAddress} · ${formatDateTime(message.receivedAt, formatLocale)}`}
              </ItemValue>
              <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" />
            </ItemActions>
          </Item>
        </RowActionSurface>
      ))}
      <InfiniteListSentinel
        hasNextPage={pagination.hasNextPage}
        isFetchingNextPage={pagination.isFetchingNextPage}
        onLoadMore={pagination.loadMore}
      />
      {pagination.isError && messages.length > 0 ? (
        <Alert variant="default" role="status">
          <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
          <AlertTitle>No se pudieron cargar más correos</AlertTitle>
          <AlertDescription>
            La lista conserva los correos que ya tenías.
          </AlertDescription>
          <AlertAction>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={pagination.retryPage}
              disabled={pagination.isFetchingNextPage}
            >
              <RefreshCw aria-hidden="true" /> Reintentar
            </Button>
          </AlertAction>
        </Alert>
      ) : null}
    </>
  )
}
