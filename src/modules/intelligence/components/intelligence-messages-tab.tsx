"use client"

import type { IntelligenceMessagesState } from "@/src/modules/intelligence/hooks/use-intelligence-messages"
import { MessageFilterControls } from "@/src/modules/intelligence/components/message-filter-controls"
import { MessagesListStates } from "@/src/modules/intelligence/components/messages-list-states"
import { MessagesList } from "@/src/modules/intelligence/components/messages-list"
import { MessagesRateLimitAlert } from "@/src/modules/intelligence/components/messages-rate-limit-alert"
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/src/shared/components/ui/alert"
import { Button } from "@/src/shared/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { Mail, RefreshCw, Search, X } from "lucide-react"

type IntelligenceMessagesTabProps = {
  messages: IntelligenceMessagesState
  formatLocale: string
  onOpenMessage: (messageId: string) => void
}

/** Messages tab: rate limit, list states, filters and rows. */
export function IntelligenceMessagesTab({
  messages,
  formatLocale,
  onOpenMessage,
}: IntelligenceMessagesTabProps) {
  const { filter, rateLimit, pagination, listState } = messages

  return (
    <>
      {rateLimit.limited ? (
        <MessagesRateLimitAlert
          retrying={rateLimit.retryInProgress}
          onRetry={rateLimit.retryNow}
        />
      ) : null}
      <MessagesListStates state={listState} onRetry={pagination.refetch} />
      {listState === "list" ? (
        <>
          {pagination.hasPendingMessageUpdates ? (
            <Alert variant="default" role="status">
              <Mail className="size-4 shrink-0" aria-hidden="true" />
              <AlertTitle>Hay correos nuevos</AlertTitle>
              <AlertDescription>
                La sincronización terminó. Actualiza la lista; se recargará
                desde la primera página.
              </AlertDescription>
              <AlertAction>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={pagination.refresh}
                  disabled={rateLimit.retryInProgress}
                >
                  <RefreshCw aria-hidden="true" /> Actualizar
                </Button>
              </AlertAction>
            </Alert>
          ) : null}
          <div className="flex flex-col gap-2">
            <p className="px-1 text-xs text-muted-foreground">
              {messages.messages.length}{" "}
              {messages.messages.length === 1 ? "correo" : "correos"}
              {messages.reviewRequiredCount === undefined
                ? null
                : ` · ${messages.reviewRequiredCount} en revisión`}
            </p>
            <MessageFilterControls
              query={filter.query}
              status={filter.status}
              onQueryChange={filter.onQueryChange}
              onStatusChange={filter.onStatusChange}
            />
            {filter.active ? (
              <p className="px-1 text-xs leading-relaxed text-muted-foreground">
                La búsqueda cubre todos los correos, no solo los cargados.
              </p>
            ) : null}
          </div>
          {filter.active && messages.messages.length === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Search aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle>Ningún correo cargado coincide</EmptyTitle>
                <EmptyDescription>
                  Cambia el texto o el estado, o limpia los filtros para ver la
                  lista completa.
                </EmptyDescription>
              </EmptyHeader>
              <Button type="button" onClick={filter.clear}>
                <X aria-hidden="true" /> Limpiar filtros
              </Button>
            </Empty>
          ) : null}
          <MessagesList
            messages={messages.messages}
            formatLocale={formatLocale}
            onOpenMessage={onOpenMessage}
            pagination={pagination}
          />
        </>
      ) : null}
    </>
  )
}
