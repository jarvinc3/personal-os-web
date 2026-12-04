"use client"

import { useMessagesRateLimitRetry } from "@/src/modules/intelligence/hooks/use-messages-rate-limit-retry"
import type { useIntelligence } from "@/src/modules/intelligence/hooks/use-intelligence"
import { resolveMessagesListState } from "@/src/modules/intelligence/lib/messages-list-state"
import {
  ALL_MESSAGE_STATUSES,
  type MessageStatusFilter,
} from "@/src/modules/intelligence/message-filters"
import { useCallback, useMemo } from "react"

type MessageFilterState = {
  query: string
  status: MessageStatusFilter
}

type IntelligenceMessagesOptions = {
  intelligence: ReturnType<typeof useIntelligence>
  reviewRequiredCount: number | undefined
  filter: MessageFilterState
  onQueryChange: (query: string) => void
  onStatusChange: (status: MessageStatusFilter) => void
}

/** Filters, pagination and rate-limit retries of the messages list. */
export function useIntelligenceMessages({
  intelligence,
  reviewRequiredCount,
  filter,
  onQueryChange,
  onStatusChange,
}: IntelligenceMessagesOptions) {
  const { messagesQuery, loadNextMessagesPage, refreshMessages } = intelligence
  const messages = useMemo(
    () => messagesQuery.data?.pages.flatMap((page) => page.items) ?? [],
    [messagesQuery.data?.pages]
  )
  const filtersActive =
    filter.query.trim().length > 0 || filter.status !== ALL_MESSAGE_STATUSES
  const {
    hasNextPage,
    isFetching: isFetchingMessages,
    isFetchingNextPage,
    refetch: refetchMessages,
  } = messagesQuery
  const retryInProgress = isFetchingMessages || isFetchingNextPage

  const retryMessages = useCallback(() => {
    if (hasNextPage && messages.length > 0) {
      void loadNextMessagesPage()
      return
    }
    void refetchMessages()
  }, [hasNextPage, loadNextMessagesPage, messages.length, refetchMessages])
  const { rateLimitError, resetAttempts } = useMessagesRateLimitRetry({
    error: messagesQuery.error,
    retryInProgress,
    retry: retryMessages,
  })
  const retryNow = useCallback(() => {
    resetAttempts()
    retryMessages()
  }, [resetAttempts, retryMessages])
  const loadMore = useCallback(() => {
    if (!hasNextPage || isFetchingNextPage || messagesQuery.error) {
      return
    }
    void loadNextMessagesPage()
  }, [
    hasNextPage,
    isFetchingNextPage,
    loadNextMessagesPage,
    messagesQuery.error,
  ])
  const listState = resolveMessagesListState({
    isPending: messagesQuery.isPending,
    isError: messagesQuery.isError,
    hasRateLimitError: Boolean(rateLimitError),
    messageCount: messages.length,
  })

  return {
    messages,
    listState,
    reviewRequiredCount,
    filter: {
      ...filter,
      active: filtersActive,
      onQueryChange,
      onStatusChange,
      clear: () => {
        onQueryChange("")
        onStatusChange(ALL_MESSAGE_STATUSES)
      },
    },
    rateLimit: {
      limited: Boolean(rateLimitError),
      retryInProgress,
      retryNow,
    },
    pagination: {
      hasNextPage: Boolean(hasNextPage) && !messagesQuery.error,
      isFetchingNextPage,
      loadMore,
      isError: messagesQuery.isError,
      retryPage: () => void loadNextMessagesPage(),
      refetch: () => void refetchMessages(),
      refresh: () => void refreshMessages(),
      hasPendingMessageUpdates: intelligence.hasPendingMessageUpdates,
    },
  }
}

export type IntelligenceMessagesState = ReturnType<
  typeof useIntelligenceMessages
>
