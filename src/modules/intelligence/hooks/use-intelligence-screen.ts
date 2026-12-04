"use client"

import { useIntelligence } from "@/src/modules/intelligence/hooks/use-intelligence"
import { useIntelligenceMessages } from "@/src/modules/intelligence/hooks/use-intelligence-messages"
import { useReviewRequiredCount } from "@/src/modules/intelligence/hooks/use-ai-evidence"
import {
  ALL_MESSAGE_STATUSES,
  type MessageStatusFilter,
} from "@/src/modules/intelligence/message-filters"
import { useFormatLocale } from "@/src/modules/settings/hooks/use-format-locale"
import { useState } from "react"

/** Queries, Gmail view model and message list of the intelligence screen. */
export function useIntelligenceScreen() {
  const formatLocale = useFormatLocale()
  const [messageQuery, setMessageQuery] = useState("")
  const [messageStatus, setMessageStatus] =
    useState<MessageStatusFilter>(ALL_MESSAGE_STATUSES)
  const intelligence = useIntelligence({
    messageFilter: { query: messageQuery, status: messageStatus },
  })
  const reviewRequiredCountQuery = useReviewRequiredCount(
    Boolean(intelligence.dashboardQuery.data?.connection.connected)
  )
  const dashboard = intelligence.dashboardQuery.data
  const messages = useIntelligenceMessages({
    intelligence,
    reviewRequiredCount: reviewRequiredCountQuery.data,
    filter: { query: messageQuery, status: messageStatus },
    onQueryChange: setMessageQuery,
    onStatusChange: setMessageStatus,
  })

  return {
    dashboardQuery: intelligence.dashboardQuery,
    dashboard,
    oauthDiagnostics: intelligence.oauthDiagnosticsQuery.data,
    formatLocale,
    messages,
    connectMutation: intelligence.connectMutation,
    syncMutation: intelligence.syncMutation,
    resetMutation: intelligence.resetMutation,
    emailSocketStatus: intelligence.emailSocketStatus,
  }
}
