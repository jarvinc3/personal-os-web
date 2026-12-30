"use client"

import { GmailConnectSheet } from "@/src/modules/intelligence/components/gmail/gmail-connect-sheet"
import { IntelligenceAdminSection } from "@/src/modules/intelligence/components/roles/intelligence-admin-section"
import { IntelligenceGmailSection } from "@/src/modules/intelligence/components/gmail/intelligence-gmail-section"
import { IntelligenceKnowledgeSection } from "@/src/modules/intelligence/components/knowledge/intelligence-knowledge-section"
import { IntelligenceMessageDetail } from "@/src/modules/intelligence/components/messages/intelligence-message-detail-sheet"
import { IntelligenceScreenError } from "@/src/modules/intelligence/components/layout/intelligence-screen-error"
import { IntelligenceScreenLoading } from "@/src/modules/intelligence/components/layout/intelligence-screen-loading"
import { IntelligenceTabs } from "@/src/modules/intelligence/components/layout/intelligence-tabs"
import { MESSAGE_RETURN_TRANSACTION_QUERY_KEY } from "@/src/modules/intelligence/constants"
import { INTELLIGENCE_SHEET_KEYS } from "@/src/modules/intelligence/constants/sheet-keys"
import { useIntelligenceScreen } from "@/src/modules/intelligence/hooks/use-intelligence-screen"
import { buildIntelligenceGmailView } from "@/src/modules/intelligence/lib/gmail/gmail-dashboard-view"
import { shouldReturnToTransactionOnMessageClose } from "@/src/modules/intelligence/lib/messages/message-return"
import { usePageHeader } from "@/src/shared/hooks/use-page-header"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { useRouter, useSearchParams } from "next/navigation"
import { useCallback } from "react"

export function IntelligenceScreen() {
  return <IntelligenceScreenBody />
}

function IntelligenceScreenBody() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const screen = useIntelligenceScreen()
  const {
    open: messageSheetOpen,
    sheetId: selectedMessageId,
    setOpen: setMessageSheetOpen,
  } = useSheetParam(INTELLIGENCE_SHEET_KEYS.message, { closeMode: "replace" })
  const connectSheet = useSheetParam(INTELLIGENCE_SHEET_KEYS.emailConnect)
  const returnToTransactionId = searchParams.get(
    MESSAGE_RETURN_TRANSACTION_QUERY_KEY
  )
  const handleMessageSheetOpenChange = useCallback(
    (open: boolean) => {
      if (
        shouldReturnToTransactionOnMessageClose(open, returnToTransactionId)
      ) {
        router.back()
        return
      }
      setMessageSheetOpen(open)
    },
    [returnToTransactionId, router, setMessageSheetOpen]
  )
  usePageHeader({ title: "Inteligencia" })

  if (screen.dashboardQuery.isPending) {
    return <IntelligenceScreenLoading />
  }

  if (screen.dashboardQuery.isError || !screen.dashboard) {
    return (
      <IntelligenceScreenError
        onRetry={() => void screen.dashboardQuery.refetch()}
      />
    )
  }

  const dashboard = screen.dashboard
  const connection = dashboard.connection
  const gmail = buildIntelligenceGmailView({
    dashboard,
    oauthDiagnostics: screen.oauthDiagnostics,
    formatLocale: screen.formatLocale,
  })
  const openMessage = (messageId: string) =>
    setMessageSheetOpen(true, messageId)
  const runReset = async () => {
    await screen.resetMutation.mutateAsync(undefined)
    screen.syncMutation.mutate()
  }

  return (
    <main className="mx-auto flex min-h-full w-full max-w-4xl flex-col gap-5 p-4 pb-10 md:px-6">
      <IntelligenceGmailSection
        gmail={gmail}
        emailSocketStatus={screen.emailSocketStatus}
        formatLocale={screen.formatLocale}
        connectBusy={screen.connectMutation.isPending}
        syncBusy={screen.syncMutation.isPending}
        resetBusy={screen.resetMutation.isPending}
        onConnect={() => connectSheet.setOpen(true)}
        onSync={() => screen.syncMutation.mutate()}
        onReset={runReset}
      />
      <IntelligenceKnowledgeSection />
      <IntelligenceAdminSection role={dashboard.role} />
      <IntelligenceTabs
        connected={gmail.connected}
        messages={screen.messages}
        formatLocale={screen.formatLocale}
        onOpenMessage={openMessage}
      />
      <IntelligenceMessageDetail
        messageId={selectedMessageId ?? ""}
        open={messageSheetOpen}
        onOpenChange={handleMessageSheetOpenChange}
      />
      <GmailConnectSheet
        open={connectSheet.open}
        onOpenChange={connectSheet.setOpen}
        reconnect={connection.connected}
        importStartAt={connection.connected ? connection.importStartAt : null}
        senderFilter={connection.connected ? connection.senderFilter : null}
        pending={screen.connectMutation.isPending}
        onConnect={(body) =>
          screen.connectMutation.mutate(body, {
            onError: (error) => {
              appToast.error({
                text1:
                  error instanceof Error && error.message
                    ? error.message
                    : "No se pudo iniciar la conexión con Gmail",
              })
            },
          })
        }
      />
    </main>
  )
}
