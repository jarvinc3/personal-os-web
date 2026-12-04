"use client"

import { EmailSocketBadge } from "@/src/modules/intelligence/components/email-socket-badge"
import { GmailActionsMenu } from "@/src/modules/intelligence/components/gmail-actions-menu"
import { GmailConnectEmpty } from "@/src/modules/intelligence/components/gmail-connect-empty"
import { GmailCoverageBadges } from "@/src/modules/intelligence/components/gmail-coverage-badges"
import { GmailResetDialog } from "@/src/modules/intelligence/components/gmail-reset-dialog"
import { GmailStatusAlert } from "@/src/modules/intelligence/components/gmail-status-alert"
import { GmailStatusGlyph } from "@/src/modules/intelligence/components/gmail-status-glyph"
import {
  gmailStatusToneClass,
  type IntelligenceGmailView,
} from "@/src/modules/intelligence/lib/gmail-dashboard-view"
import type { EmailSocketStatus } from "@/src/modules/intelligence/lib/intelligence-labels"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Mail, Unplug } from "lucide-react"
import { useState } from "react"

type IntelligenceGmailSectionProps = {
  gmail: IntelligenceGmailView
  emailSocketStatus: EmailSocketStatus
  formatLocale: string
  connectBusy: boolean
  syncBusy: boolean
  resetBusy: boolean
  onConnect: () => void
  onSync: () => void
  onReset: () => Promise<void>
}

/** Gmail card: connection status, live channel, coverage and actions. */
export function IntelligenceGmailSection({
  gmail,
  emailSocketStatus,
  formatLocale,
  connectBusy,
  syncBusy,
  resetBusy,
  onConnect,
  onSync,
  onReset,
}: IntelligenceGmailSectionProps) {
  const [resetOpen, setResetOpen] = useState(false)
  const { connected, connection, status } = gmail

  async function confirmReset() {
    try {
      await onReset()
      setResetOpen(false)
    } catch {
      // The reset mutation already reports its failure; keep the dialog open.
    }
  }

  return (
    <>
      <SummarySection
        title={connected ? "Gmail" : "Fuente de correo"}
        subtitle={
          connected
            ? `${connection.emailAddress ?? "Cuenta conectada"} · ${status.title}`
            : "Conecta una cuenta para importar y revisar tus mensajes."
        }
        icon={Mail}
        collapsible={connected}
        defaultOpen={status.state !== "up_to_date"}
        right={
          connected ? (
            <div className="flex items-center gap-2">
              {status.showsLiveChannel ? (
                <EmailSocketBadge status={emailSocketStatus} />
              ) : null}
              <span
                role="img"
                aria-label={status.title}
                className={gmailStatusToneClass(status)}
              >
                <GmailStatusGlyph status={status} className="size-5" />
              </span>
            </div>
          ) : (
            <span role="img" aria-label="Gmail desconectado">
              <Unplug
                className="size-5 text-muted-foreground"
                aria-hidden="true"
              />
            </span>
          )
        }
      >
        {connected ? (
          <>
            <GmailStatusAlert
              status={status}
              retryAt={gmail.retryAt}
              primaryBusy={
                status.primaryAction === "sync" ? syncBusy : connectBusy
              }
              onPrimary={status.primaryAction === "sync" ? onSync : onConnect}
            />
            <GmailCoverageBadges view={gmail} formatLocale={formatLocale} />
            <GmailActionsMenu
              syncBusy={syncBusy}
              connectBusy={connectBusy}
              resetBusy={resetBusy}
              syncInProgress={Boolean(connection.syncInProgress)}
              status={status}
              onSync={onSync}
              onReconnect={onConnect}
              onRequestReset={() => setResetOpen(true)}
            />
          </>
        ) : (
          <GmailConnectEmpty connectBusy={connectBusy} onConnect={onConnect} />
        )}
      </SummarySection>
      <GmailResetDialog
        open={resetOpen}
        onOpenChange={setResetOpen}
        importScope={gmail.importScope}
        pending={resetBusy}
        onConfirm={() => void confirmReset()}
      />
    </>
  )
}
