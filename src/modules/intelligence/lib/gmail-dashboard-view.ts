import { emailImportScopeLabel } from "@/src/modules/intelligence/email-connect"
import {
  resolveGmailStatus,
  type GmailStatus,
} from "@/src/modules/intelligence/gmail-status"
import {
  describeSyncFailure,
  resolveDashboardSyncFailure,
} from "@/src/modules/intelligence/sync-status"
import type {
  AiEmailOAuthDiagnostics,
  IntelligenceDashboard,
} from "@/src/modules/intelligence/types/intelligence.types"
import { formatDateTime } from "@/src/shared/lib/date-format"

type IntelligenceConnection = IntelligenceDashboard["connection"]

type GmailViewInput = {
  dashboard: IntelligenceDashboard
  oauthDiagnostics: AiEmailOAuthDiagnostics | undefined
  formatLocale: string
}

export type IntelligenceGmailView = {
  connected: boolean
  connection: IntelligenceConnection
  status: GmailStatus
  importScope: string
  importVariant: "success" | "warning" | "secondary"
  retryAt: number | undefined
  coverage: {
    importedMessages: number
    firstMessageAt: string | null | undefined
    latestMessageAt: string | null | undefined
    recentMessages: number
    initialSyncCompleted: boolean
  }
}

/** Color of the status glyph in the Gmail card. */
export function gmailStatusToneClass(status: GmailStatus): string {
  if (status.tone === "warning") {
    return "text-amber-600"
  }
  if (status.state === "syncing" || status.state === "classifying") {
    return "text-muted-foreground"
  }
  return "text-emerald-600"
}

function importScopeFor(
  connection: IntelligenceConnection,
  formatLocale: string
): string {
  return (
    emailImportScopeLabel(
      {
        importStartAt: connection.connected ? connection.importStartAt : null,
        senderFilter: connection.connected ? connection.senderFilter : null,
      },
      formatLocale
    ) ?? "desde el 1 de enero de 2026"
  )
}

function importVariantFor({
  initialSyncCompleted,
  tone,
}: {
  initialSyncCompleted: boolean
  tone: GmailStatus["tone"]
}): "success" | "warning" | "secondary" {
  if (initialSyncCompleted) {
    return "success"
  }
  if (tone === "warning") {
    return "warning"
  }
  return "secondary"
}

function gmailStatusFor({
  connection,
  oauthIncomplete,
  formatLocale,
}: {
  connection: IntelligenceConnection
  oauthIncomplete: boolean
  formatLocale: string
}): GmailStatus {
  const syncProgress = connection.connected ? connection.syncProgress : null
  const syncFailure = resolveDashboardSyncFailure({
    connection,
    progress: syncProgress,
  })
  const attemptedAt = syncFailure?.occurredAt
    ? formatDateTime(syncFailure.occurredAt, formatLocale)
    : null
  const failureCopy = syncFailure
    ? describeSyncFailure({
        failure: syncFailure,
        attemptedAt,
        requiresReconnect: connection.connected && connection.requiresReconnect,
      })
    : null
  const nextRunLabel = syncProgress?.nextRunAt
    ? formatDateTime(
        new Date(syncProgress.nextRunAt).toISOString(),
        formatLocale
      )
    : null

  return resolveGmailStatus({
    connected: connection.connected,
    requiresReconnect: connection.connected && connection.requiresReconnect,
    oauthIncomplete: connection.connected && oauthIncomplete,
    failure: failureCopy,
    progress: syncProgress,
    initialSyncCompletedAt: connection.initialSyncCompletedAt ?? null,
    syncInProgress: Boolean(connection.syncInProgress),
    lastSyncedAtLabel: connection.lastSyncedAt
      ? formatDateTime(connection.lastSyncedAt, formatLocale)
      : null,
    nextRunLabel,
  })
}

function retryAtFor(connection: IntelligenceConnection) {
  const progress = connection.connected ? connection.syncProgress : null
  if (progress && ["waiting", "retrying"].includes(progress.status)) {
    return progress.retryAt
  }
  return undefined
}

/** Gmail card model: connection state, import scope and coverage badges. */
export function buildIntelligenceGmailView({
  dashboard,
  oauthDiagnostics,
  formatLocale,
}: GmailViewInput): IntelligenceGmailView {
  const connection = dashboard.connection
  const status = gmailStatusFor({
    connection,
    oauthIncomplete: oauthDiagnostics?.configured === false,
    formatLocale,
  })

  return {
    connected: connection.connected,
    connection,
    status,
    importScope: importScopeFor(connection, formatLocale),
    importVariant: importVariantFor({
      initialSyncCompleted: Boolean(connection.initialSyncCompletedAt),
      tone: status.tone,
    }),
    retryAt: retryAtFor(connection),
    coverage: {
      importedMessages: dashboard.counters.importedMessages,
      firstMessageAt: dashboard.receivedRange?.firstMessageAt,
      latestMessageAt: dashboard.receivedRange?.latestMessageAt,
      recentMessages: dashboard.counters.recentMessages,
      initialSyncCompleted: Boolean(connection.initialSyncCompletedAt),
    },
  }
}
