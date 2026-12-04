"use client"

import {
  getMessagesRateLimitError,
  MESSAGES_RATE_LIMIT_MAX_AUTO_RETRIES,
  messagesRateLimitDelayMs,
} from "@/src/modules/intelligence/messages-rate-limit"
import { useCallback, useEffect, useRef } from "react"

type MessagesRateLimitRetryOptions = {
  error: unknown
  retryInProgress: boolean
  retry: () => void
}

/** Retries the messages list with a bounded wait while the API rate-limits it. */
export function useMessagesRateLimitRetry({
  error,
  retryInProgress,
  retry,
}: MessagesRateLimitRetryOptions) {
  const rateLimitError = getMessagesRateLimitError(error)
  const attemptsRef = useRef(0)

  useEffect(() => {
    if (!rateLimitError) {
      attemptsRef.current = 0
      return
    }
    if (
      retryInProgress ||
      attemptsRef.current >= MESSAGES_RATE_LIMIT_MAX_AUTO_RETRIES
    ) {
      return
    }
    const timer = window.setTimeout(
      () => {
        attemptsRef.current += 1
        retry()
      },
      messagesRateLimitDelayMs({
        error: rateLimitError,
        attempt: attemptsRef.current,
      })
    )
    return () => {
      window.clearTimeout(timer)
    }
  }, [rateLimitError, retryInProgress, retry])

  const resetAttempts = useCallback(() => {
    attemptsRef.current = 0
  }, [])

  return { rateLimitError, resetAttempts }
}
