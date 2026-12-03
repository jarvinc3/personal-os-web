"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { useIntelligenceMessage } from "@/src/modules/intelligence/hooks/use-intelligence"
import { INTELLIGENCE_SHEET_KEYS } from "@/src/modules/intelligence/constants/sheet-keys"
import { SheetHelpAction } from "@/src/modules/help"
import { MESSAGE_RETURN_TRANSACTION_QUERY_KEY } from "@/src/modules/intelligence/constants"
import { shouldReturnToTransactionOnMessageClose } from "@/src/modules/intelligence/lib/message-return"
import { shortMessageId } from "@/src/modules/intelligence/message-id"
import { GmailConnectSheet } from "@/src/modules/intelligence/components/gmail-connect-sheet"
import { emailImportScopeLabel } from "@/src/modules/intelligence/email-connect"
import { useFormatLocale } from "@/src/modules/settings/hooks/use-format-locale"
import { appToast } from "@/src/shared/lib/app-toast"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { InfiniteListSentinel } from "@/src/shared/components/feedback/infinite-list-sentinel"
import { Button } from "@/src/shared/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { Skeleton } from "@/src/shared/components/ui/skeleton"
import { Badge } from "@/src/shared/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/src/shared/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/src/shared/components/ui/alert-dialog"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/src/shared/components/ui/tabs"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"
import { Field, FieldLabel } from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/src/shared/components/ui/select"
import {
  ALL_MESSAGE_STATUSES,
  MESSAGE_STATUS_FILTERS,
  MESSAGE_STATUS_LABELS,
  type MessageStatusFilter,
} from "@/src/modules/intelligence/message-filters"
import { usePageHeader } from "@/src/shared/hooks/use-page-header"
import { useTabsBehavior } from "@/src/shared/hooks/use-tabs-behavior"
import { formatDate, formatDateTime } from "@/src/shared/lib/date-format"
import {
  AlertCircle,
  BrainCircuit,
  CalendarDays,
  CheckCircle2,
  ChevronRightIcon,
  Clock3,
  FileText,
  Inbox,
  ListFilter,
  LoaderCircle,
  Mail,
  MoreHorizontal,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Unplug,
  Wifi,
  WifiOff,
  X,
  type LucideIcon,
} from "lucide-react"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useIntelligence } from "./hooks/use-intelligence"
import { useReviewRequiredCount } from "./hooks/use-ai-evidence"
import {
  getMessagesRateLimitError,
  MESSAGES_RATE_LIMIT_MAX_AUTO_RETRIES,
  messagesRateLimitDelayMs,
} from "./messages-rate-limit"
import { cn } from "@/src/shared/lib/utils"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { AiEvidenceSection } from "./components/ai-evidence-section"
import { EmailSignalSection } from "./components/email-signal-section"
import { ReviewSection } from "./components/review-section"
import {
  describeVerification,
  knowledgeScopeLabel,
  latestBySequence,
  observationTypeLabel,
  verifierActorLabel,
  verificationVerdictLabel,
} from "./analysis-labels"
import {
  classificationRouteLabel,
  classificationTypeLabel,
  describeClassification,
} from "./lib/classification-description"
import {
  emailSocketStatusLabel,
  emailSocketStatusText,
  type EmailSocketStatus,
} from "./lib/intelligence-labels"
import { resolveMessagesListState } from "./lib/messages-list-state"
import { resolveGmailStatus, type GmailStatus } from "./gmail-status"
import { describeSyncFailure, resolveDashboardSyncFailure } from "./sync-status"
import {
  ALERT_TONE_CLASS_NAME,
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/src/shared/components/ui/alert"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { LinkPendingOverlay } from "@/src/shared/components/shell/navigation-pending"
import Link from "next/link"

const MESSAGE_STATUS_OPTIONS = [
  {
    value: ALL_MESSAGE_STATUSES,
    label: "Todos los estados",
  },
  ...MESSAGE_STATUS_FILTERS.map((status) => ({
    value: status,
    label: MESSAGE_STATUS_LABELS[status],
  })),
]

export function IntelligenceScreen() {
  return <IntelligenceScreenBody />
}

function IntelligenceScreenBody() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [messageQuery, setMessageQuery] = useState("")
  const [messageStatus, setMessageStatus] =
    useState<MessageStatusFilter>(ALL_MESSAGE_STATUSES)
  const {
    dashboardQuery,
    oauthDiagnosticsQuery,
    messagesQuery,
    hasPendingMessageUpdates,
    refreshMessages,
    loadNextMessagesPage,
    connectMutation,
    syncMutation,
    resetMutation,
    emailSocketStatus,
  } = useIntelligence({
    messageFilter: { query: messageQuery, status: messageStatus },
  })
  const reviewRequiredCountQuery = useReviewRequiredCount(
    Boolean(dashboardQuery.data?.connection.connected)
  )
  const [resetDialogOpen, setResetDialogOpen] = useState(false)
  const tabsBehavior = useTabsBehavior({
    defaultValue: "messages",
    persistKey: "intelligence-view",
  })
  const {
    open: messageSheetOpen,
    sheetId: selectedMessageId,
    setOpen: setMessageSheetOpen,
  } = useSheetParam(INTELLIGENCE_SHEET_KEYS.message, { closeMode: "replace" })
  const connectSheet = useSheetParam(INTELLIGENCE_SHEET_KEYS.emailConnect)
  const formatLocale = useFormatLocale()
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

  const messages = useMemo(
    () => messagesQuery.data?.pages.flatMap((page) => page.items) ?? [],
    [messagesQuery.data?.pages]
  )
  const messageFiltersActive =
    messageQuery.trim().length > 0 || messageStatus !== ALL_MESSAGE_STATUSES
  const reviewRequiredCount = reviewRequiredCountQuery.data
  const {
    hasNextPage,
    isFetching: isFetchingMessages,
    isFetchingNextPage,
    refetch: refetchMessages,
  } = messagesQuery
  const messagesRateLimitError = getMessagesRateLimitError(messagesQuery.error)
  const messagesListState = resolveMessagesListState({
    isPending: messagesQuery.isPending,
    isError: messagesQuery.isError,
    hasRateLimitError: Boolean(messagesRateLimitError),
    messageCount: messages.length,
  })
  const messagesRateLimitAttemptsRef = useRef(0)
  const messagesRetryInProgress = isFetchingMessages || isFetchingNextPage
  const retryMessages = useCallback(() => {
    if (hasNextPage && messages.length > 0) {
      void loadNextMessagesPage()
      return
    }
    void refetchMessages()
  }, [hasNextPage, loadNextMessagesPage, messages.length, refetchMessages])
  const retryMessagesNow = useCallback(() => {
    messagesRateLimitAttemptsRef.current = 0
    retryMessages()
  }, [retryMessages])
  const queryProgress = dashboardQuery.data?.connection.connected
    ? dashboardQuery.data.connection.syncProgress
    : null
  const retryAt =
    queryProgress && ["waiting", "retrying"].includes(queryProgress.status)
      ? queryProgress.retryAt
      : undefined
  const now = useRetryClock(retryAt)
  useEffect(() => {
    if (!messagesRateLimitError) {
      messagesRateLimitAttemptsRef.current = 0
      return
    }
    if (
      messagesRetryInProgress ||
      messagesRateLimitAttemptsRef.current >=
        MESSAGES_RATE_LIMIT_MAX_AUTO_RETRIES
    ) {
      return
    }
    const timer = window.setTimeout(
      () => {
        messagesRateLimitAttemptsRef.current += 1
        retryMessages()
      },
      messagesRateLimitDelayMs({
        error: messagesRateLimitError,
        attempt: messagesRateLimitAttemptsRef.current,
      })
    )
    return () => {
      window.clearTimeout(timer)
    }
  }, [messagesRateLimitError, messagesRetryInProgress, retryMessages])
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

  if (dashboardQuery.isPending) {
    return (
      <main className="mx-auto flex w-full max-w-4xl flex-col gap-5 p-4 pb-10 md:px-6">
        <Skeleton className="h-28 w-full rounded-2xl" />
        <Skeleton className="h-16 w-full rounded-2xl" />
        <Skeleton className="h-80 w-full rounded-2xl" />
      </main>
    )
  }

  if (dashboardQuery.isError || !dashboardQuery.data) {
    return (
      <main className="mx-auto flex w-full max-w-4xl flex-col gap-5 p-4 pb-10 md:px-6">
        <SummarySection title="Inteligencia" icon={BrainCircuit}>
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <AlertCircle aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle>No se pudo cargar Inteligencia</EmptyTitle>
              <EmptyDescription>
                Revisa tu conexión e inténtalo otra vez.
              </EmptyDescription>
            </EmptyHeader>
            <Button type="button" onClick={() => void dashboardQuery.refetch()}>
              <RefreshCw aria-hidden="true" /> Reintentar
            </Button>
          </Empty>
        </SummarySection>
      </main>
    )
  }

  const dashboard = dashboardQuery.data
  const connected = dashboard.connection.connected
  const receivedRange = dashboard.receivedRange
  const connection = dashboard.connection
  const importScope =
    emailImportScopeLabel(
      {
        importStartAt: connection.connected ? connection.importStartAt : null,
        senderFilter: connection.connected ? connection.senderFilter : null,
      },
      formatLocale
    ) ?? "desde el 1 de enero de 2026"
  const requiresReconnect = connection.connected && connection.requiresReconnect
  const syncProgress = connection.connected ? connection.syncProgress : null
  const oauthIncomplete =
    connection.connected && oauthDiagnosticsQuery.data?.configured === false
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
        requiresReconnect,
      })
    : null

  const nextRunLabel = syncProgress?.nextRunAt
    ? formatDateTime(
        new Date(syncProgress.nextRunAt).toISOString(),
        formatLocale
      )
    : null
  const gmailStatus = resolveGmailStatus({
    connected,
    requiresReconnect,
    oauthIncomplete,
    failure: failureCopy,
    progress: syncProgress,
    initialSyncCompletedAt: connection.initialSyncCompletedAt ?? null,
    syncInProgress: Boolean(connection.syncInProgress),
    lastSyncedAtLabel: connection.lastSyncedAt
      ? formatDateTime(connection.lastSyncedAt, formatLocale)
      : null,
    nextRunLabel,
  })
  const primaryAction = gmailStatus.primaryAction
  const primaryActionBusy =
    primaryAction === "sync"
      ? syncMutation.isPending
      : connectMutation.isPending
  const PrimaryActionIcon = primaryAction === "sync" ? RefreshCw : Mail
  const SocketStatusIcon = EMAIL_SOCKET_ICONS[emailSocketStatus]
  const socketStatusIconClass = EMAIL_SOCKET_ICON_CLASSES[emailSocketStatus]
  const importVariant = importBadgeVariant({
    initialSyncCompletedAt: connection.initialSyncCompletedAt,
    tone: gmailStatus.tone,
  })
  const runPrimaryAction = () => {
    if (primaryAction === "sync") {
      syncMutation.mutate()
      return
    }
    connectSheet.setOpen(true)
  }

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-5 p-4 pb-10 md:px-6">
      <SummarySection
        title={connected ? "Gmail" : "Fuente de correo"}
        subtitle={
          connected
            ? `${dashboard.connection.emailAddress ?? "Cuenta conectada"} · ${gmailStatus.title}`
            : "Conecta una cuenta para importar y revisar tus mensajes."
        }
        icon={Mail}
        collapsible={connected}
        defaultOpen={gmailStatus.state !== "up_to_date"}
        right={
          connected ? (
            <div className="flex items-center gap-2">
              {gmailStatus.showsLiveChannel ? (
                <Badge
                  variant="outline"
                  className="gap-1.5"
                  aria-live="polite"
                  aria-label={emailSocketStatusLabel(emailSocketStatus)}
                  title={emailSocketStatusLabel(emailSocketStatus)}
                >
                  <SocketStatusIcon
                    className={socketStatusIconClass}
                    aria-hidden="true"
                  />
                  {emailSocketStatusText(emailSocketStatus)}
                </Badge>
              ) : null}
              <span
                role="img"
                aria-label={gmailStatus.title}
                className={gmailStatusToneClass(gmailStatus)}
              >
                <GmailStatusGlyph status={gmailStatus} className="size-5" />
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
            <Alert
              variant="default"
              className={
                gmailStatus.tone
                  ? ALERT_TONE_CLASS_NAME[gmailStatus.tone]
                  : undefined
              }
              role="status"
            >
              <GmailStatusGlyph
                status={gmailStatus}
                className="size-4 shrink-0"
              />
              <AlertTitle>{gmailStatus.title}</AlertTitle>
              <AlertDescription>
                {gmailStatus.description}
                {(syncProgress?.status === "waiting" ||
                  syncProgress?.status === "retrying") &&
                syncProgress.retryAt ? (
                  <span className="mt-2 flex">
                    <Badge
                      variant="secondary"
                      className="h-7 gap-1.5 px-3 font-mono text-sm tabular-nums"
                      aria-live="off"
                    >
                      <Clock3 className="size-3.5" aria-hidden="true" />
                      {formatRetryCountdown(syncProgress.retryAt, now)}
                    </Badge>
                  </span>
                ) : null}
              </AlertDescription>
              {primaryAction ? (
                <AlertAction>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={runPrimaryAction}
                    disabled={primaryActionBusy}
                  >
                    {primaryActionBusy ? (
                      <LoaderCircle
                        className="animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <PrimaryActionIcon aria-hidden="true" />
                    )}
                    {gmailStatus.primaryLabel}
                  </Button>
                </AlertAction>
              ) : null}
            </Alert>

            <div
              className="flex flex-wrap gap-2"
              aria-label="Resumen de cobertura del correo"
            >
              <Badge variant="outline">
                <Mail data-icon="inline-start" />
                {dashboard.counters.importedMessages} correos
              </Badge>

              <Badge variant="outline">
                Primer correo ·{" "}
                {receivedRange?.firstMessageAt
                  ? formatDate(receivedRange.firstMessageAt, formatLocale)
                  : "Sin dato"}
              </Badge>

              <Badge variant="outline">
                Más reciente ·{" "}
                {receivedRange?.latestMessageAt
                  ? formatDate(receivedRange.latestMessageAt, formatLocale)
                  : "Sin dato"}
              </Badge>

              <Badge variant="outline">
                <Clock3 data-icon="inline-start" />
                {dashboard.counters.recentMessages} en 30 días
              </Badge>

              <Badge variant={importVariant}>
                <CalendarDays data-icon="inline-start" />
                {connection.initialSyncCompletedAt
                  ? `Histórico inicial completo ${importScope}`
                  : `Importando ${importScope}`}
              </Badge>
            </div>

            <div className="flex justify-end">
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={<Button type="button" variant="outline" size="sm" />}
                >
                  <MoreHorizontal aria-hidden="true" />
                  Más acciones
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="min-w-56">
                  <DropdownMenuGroup>
                    <DropdownMenuItem
                      disabled={
                        syncMutation.isPending ||
                        connection.syncInProgress ||
                        gmailStatus.state === "syncing" ||
                        gmailStatus.state === "classifying"
                      }
                      onClick={() => syncMutation.mutate()}
                    >
                      <RefreshCw />
                      Sincronizar ahora
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      disabled={connectMutation.isPending}
                      onClick={() => connectSheet.setOpen(true)}
                    >
                      <Mail />
                      Reconectar Gmail
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      variant="destructive"
                      disabled={
                        resetMutation.isPending || connection.syncInProgress
                      }
                      onClick={() => setResetDialogOpen(true)}
                    >
                      <Trash2 />
                      Vaciar correo importado
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </>
        ) : (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Mail aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle>Conecta tu correo</EmptyTitle>
              <EmptyDescription>
                Elige desde cuándo importar antes de conectar. Puedes revocar el
                consentimiento desde Privacidad.
              </EmptyDescription>
            </EmptyHeader>
            <Button
              type="button"
              onClick={() => connectSheet.setOpen(true)}
              disabled={connectMutation.isPending}
            >
              {connectMutation.isPending ? (
                <LoaderCircle className="animate-spin" aria-hidden="true" />
              ) : (
                <Mail aria-hidden="true" />
              )}
              Conectar Gmail
            </Button>
          </Empty>
        )}
      </SummarySection>

      <SummarySection title="Conocimiento" icon={BrainCircuit}>
        <Item
          variant="default"
          render={<Link href={APP_ROUTES.app.intelligenceKnowledge} />}
        >
          <ItemMedia variant="icon">
            <BrainCircuit />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{"Explorar conocimiento"}</ItemTitle>
            <ItemDescription className="truncate text-xs">
              {
                "Consulta, exporta y borra lo que la IA aprendió de tus correos."
              }
            </ItemDescription>
          </ItemContent>
          <ItemActions>
            <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" />
            <LinkPendingOverlay />
          </ItemActions>
        </Item>
      </SummarySection>

      {dashboard.role === "ADMIN" ? (
        <SummarySection title="Administración" icon={ShieldCheck}>
          <Item
            variant="default"
            render={<Link href={APP_ROUTES.app.intelligenceAdminRoles} />}
          >
            <ItemMedia variant="icon">
              <ShieldCheck />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{"Administrar roles"}</ItemTitle>
              <ItemDescription className="truncate text-xs">
                {"Consulta y cambia los roles de Inteligencia."}
              </ItemDescription>
            </ItemContent>
            <ItemActions>
              <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" />
              <LinkPendingOverlay />
            </ItemActions>
          </Item>
          <Item
            variant="default"
            render={<Link href={APP_ROUTES.app.intelligenceAdminKnowledge} />}
          >
            <ItemMedia variant="icon">
              <BrainCircuit />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{"Cola de conocimiento"}</ItemTitle>
              <ItemDescription className="truncate text-xs">
                {"Revisa y revierte el conocimiento global."}
              </ItemDescription>
            </ItemContent>
            <ItemActions>
              <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" />
              <LinkPendingOverlay />
            </ItemActions>
          </Item>
        </SummarySection>
      ) : null}

      {connected ? (
        <Tabs {...tabsBehavior} className="flex flex-col gap-3">
          <TabsList className="w-full rounded-2xl bg-muted">
            <TabsTrigger value="messages" className="rounded-2xl py-3">
              <Mail aria-hidden="true" /> Correos
            </TabsTrigger>
            <TabsTrigger value="review" className="rounded-2xl py-3">
              <CheckCircle2 aria-hidden="true" /> Revisión
            </TabsTrigger>
            <TabsTrigger value="runs" className="rounded-2xl py-3">
              <Clock3 aria-hidden="true" /> Análisis
            </TabsTrigger>
          </TabsList>

          <TabsContent value="messages" className="flex flex-col gap-3">
            {messagesRateLimitError ? (
              <Alert
                variant="default"
                className={ALERT_TONE_CLASS_NAME.warning}
                role="status"
              >
                <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
                <AlertTitle>Demasiadas solicitudes a la lista</AlertTitle>
                <AlertDescription>
                  {messagesRetryInProgress
                    ? "La lista conserva los correos cargados. Reintentando sin recargar."
                    : "La lista conserva los correos cargados. El API limitó las solicitudes; se reintentará con una espera acotada o puedes reintentar ahora."}
                </AlertDescription>
                <AlertAction>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={retryMessagesNow}
                    disabled={messagesRetryInProgress}
                  >
                    <RefreshCw aria-hidden="true" /> Reintentar
                  </Button>
                </AlertAction>
              </Alert>
            ) : null}
            {messagesListState === "loading" ? (
              <div
                className="flex flex-col gap-2 p-2"
                aria-label="Cargando mensajes"
              >
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
              </div>
            ) : null}
            {messagesListState === "error" ? (
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <AlertCircle aria-hidden="true" />
                  </EmptyMedia>
                  <EmptyTitle>No se pudieron cargar los mensajes</EmptyTitle>
                  <EmptyDescription>
                    Los mensajes ya cargados siguen disponibles.
                  </EmptyDescription>
                </EmptyHeader>
                <Button type="button" onClick={() => void refetchMessages()}>
                  <RefreshCw aria-hidden="true" /> Reintentar
                </Button>
              </Empty>
            ) : null}
            {messagesListState === "empty" ? (
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <Inbox aria-hidden="true" />
                  </EmptyMedia>
                  <EmptyTitle>Aún no hay mensajes</EmptyTitle>
                  <EmptyDescription>
                    La sincronización agregará aquí el correo desde 2026.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : null}
            {messagesListState === "list" ? (
              <>
                {hasPendingMessageUpdates ? (
                  <Alert variant="default" role="status">
                    <Mail className="size-4 shrink-0" aria-hidden="true" />
                    <AlertTitle>Hay correos nuevos</AlertTitle>
                    <AlertDescription>
                      La sincronización terminó. Actualiza la lista; se
                      recargará desde la primera página.
                    </AlertDescription>
                    <AlertAction>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => void refreshMessages()}
                        disabled={messagesRetryInProgress}
                      >
                        <RefreshCw aria-hidden="true" /> Actualizar
                      </Button>
                    </AlertAction>
                  </Alert>
                ) : null}
                <div className="flex flex-col gap-2">
                  <p className="px-1 text-xs text-muted-foreground">
                    {messages.length}{" "}
                    {messages.length === 1 ? "correo" : "correos"}
                    {reviewRequiredCount === undefined
                      ? null
                      : ` · ${reviewRequiredCount} en revisión`}
                  </p>
                  <Field className="gap-0.5">
                    <InputGroup className="h-10 overflow-hidden px-1">
                      <InputGroupAddon align="inline-start">
                        <Search className="text-muted-foreground" />
                      </InputGroupAddon>
                      <InputGroupInput
                        value={messageQuery}
                        onChange={(event) =>
                          setMessageQuery(event.target.value)
                        }
                        placeholder="Buscar por asunto o remitente"
                        aria-label="Buscar correos"
                        maxLength={120}
                      />
                    </InputGroup>
                  </Field>
                  <Field className="flex flex-col gap-1">
                    <FieldLabel
                      htmlFor="message-status-select"
                      className="text-sm text-muted-foreground"
                    >
                      Estado del correo
                    </FieldLabel>
                    <Select
                      value={messageStatus}
                      onValueChange={(next) =>
                        setMessageStatus((next ?? "") as MessageStatusFilter)
                      }
                      items={MESSAGE_STATUS_OPTIONS}
                      modal={false}
                    >
                      <SelectTrigger
                        id="message-status-select"
                        icon={ListFilter}
                        className="w-full max-w-full cursor-pointer"
                      >
                        <SelectValue placeholder="Estado del correo" />
                      </SelectTrigger>
                      <SelectContent alignItemWithTrigger={false} side="bottom">
                        <SelectGroup>
                          <SelectLabel>Estado del correo</SelectLabel>
                          {MESSAGE_STATUS_OPTIONS.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>
                  {messageFiltersActive ? (
                    <p className="px-1 text-xs leading-relaxed text-muted-foreground">
                      La búsqueda cubre todos los correos, no solo los cargados.
                    </p>
                  ) : null}
                </div>
                {messageFiltersActive && messages.length === 0 ? (
                  <Empty>
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <Search aria-hidden="true" />
                      </EmptyMedia>
                      <EmptyTitle>Ningún correo cargado coincide</EmptyTitle>
                      <EmptyDescription>
                        Cambia el texto o el estado, o limpia los filtros para
                        ver la lista completa.
                      </EmptyDescription>
                    </EmptyHeader>
                    <Button
                      type="button"
                      onClick={() => {
                        setMessageQuery("")
                        setMessageStatus(ALL_MESSAGE_STATUSES)
                      }}
                    >
                      <X aria-hidden="true" /> Limpiar filtros
                    </Button>
                  </Empty>
                ) : null}
                {messages.map((message) => (
                  <Item
                    key={message.id}
                    variant="default"
                    render={
                      <button
                        type="button"
                        onClick={() => setMessageSheetOpen(true, message.id)}
                      />
                    }
                  >
                    <ItemMedia variant="icon">
                      <Mail />
                    </ItemMedia>
                    <ItemContent>
                      <ItemTitle className="line-clamp-2 break-words">
                        {message.subject}
                      </ItemTitle>
                      <ItemDescription className="truncate text-xs">
                        {`${message.fromAddress} · ${formatDateTime(message.receivedAt, formatLocale)}`}
                      </ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" />
                    </ItemActions>
                  </Item>
                ))}
                <InfiniteListSentinel
                  hasNextPage={Boolean(hasNextPage) && !messagesQuery.error}
                  isFetchingNextPage={isFetchingNextPage}
                  onLoadMore={loadMore}
                />
                {messagesQuery.isError && messages.length > 0 ? (
                  <Alert variant="default" role="status">
                    <AlertCircle
                      className="size-4 shrink-0"
                      aria-hidden="true"
                    />
                    <AlertTitle>No se pudieron cargar más correos</AlertTitle>
                    <AlertDescription>
                      La lista conserva los correos que ya tenías.
                    </AlertDescription>
                    <AlertAction>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => void loadNextMessagesPage()}
                        disabled={isFetchingNextPage}
                      >
                        <RefreshCw aria-hidden="true" /> Reintentar
                      </Button>
                    </AlertAction>
                  </Alert>
                ) : null}
              </>
            ) : null}
          </TabsContent>

          <TabsContent value="review" className="flex flex-col gap-3">
            <ReviewSection
              enabled={connected}
              onOpenMessage={(messageId) =>
                setMessageSheetOpen(true, messageId)
              }
            />
          </TabsContent>

          <TabsContent value="runs" className="flex flex-col gap-3">
            <AiEvidenceSection
              enabled={connected}
              view="runs"
              onOpenMessage={(messageId) =>
                setMessageSheetOpen(true, messageId)
              }
            />
          </TabsContent>
        </Tabs>
      ) : null}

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
        pending={connectMutation.isPending}
        onConnect={(body) =>
          connectMutation.mutate(body, {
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
      <AlertDialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Vaciar el correo importado?</AlertDialogTitle>
            <AlertDialogDescription>
              Se borrarán los mensajes importados, sus particiones y revisiones,
              observaciones y ejecuciones de correo. Gmail seguirá conectado;
              después volveremos a sincronizar {importScope}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={resetMutation.isPending}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={resetMutation.isPending}
              onClick={(event) => {
                event.preventDefault()
                resetMutation.mutate(undefined, {
                  onSuccess: () => {
                    setResetDialogOpen(false)
                    syncMutation.mutate()
                  },
                })
              }}
            >
              {resetMutation.isPending
                ? "Reiniciando…"
                : "Vaciar y sincronizar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  )
}

function useRetryClock(retryAt: number | undefined) {
  const [clock, setClock] = useState<{
    retryAt: number | undefined
    now: number | null
  }>({ retryAt: undefined, now: null })

  useEffect(() => {
    if (retryAt === undefined) {
      return
    }

    const update = () => setClock({ retryAt, now: Date.now() })
    const initialTimer = window.setTimeout(update, 0)
    const interval = window.setInterval(update, 1_000)
    return () => {
      window.clearTimeout(initialTimer)
      window.clearInterval(interval)
    }
  }, [retryAt])

  if (retryAt === undefined) {
    return null
  }
  if (clock.retryAt !== retryAt) {
    return null
  }

  return clock.now
}

function formatRetryCountdown(retryAt: number, now: number | null) {
  if (now === null) {
    return "calculando la espera"
  }
  const remainingSeconds = Math.max(0, Math.ceil((retryAt - now) / 1_000))
  if (remainingSeconds === 0) {
    return "Reintento en curso"
  }
  const minutes = Math.floor(remainingSeconds / 60)
  const seconds = remainingSeconds % 60
  return `Reintento en ${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
}

const EMAIL_SOCKET_ICONS = {
  connected: Wifi,
  connecting: LoaderCircle,
  disconnected: WifiOff,
} satisfies Record<EmailSocketStatus, LucideIcon>

const EMAIL_SOCKET_ICON_CLASSES = {
  connected: "size-3.5 text-emerald-600",
  connecting: "size-3.5 animate-spin",
  disconnected: "size-3.5 text-muted-foreground",
} satisfies Record<EmailSocketStatus, string>

function gmailStatusToneClass(status: GmailStatus): string {
  if (status.tone === "warning") {
    return "text-amber-600"
  }
  if (status.state === "syncing" || status.state === "classifying") {
    return "text-muted-foreground"
  }
  return "text-emerald-600"
}

function importBadgeVariant({
  initialSyncCompletedAt,
  tone,
}: {
  initialSyncCompletedAt: string | null | undefined
  tone: GmailStatus["tone"]
}): "success" | "warning" | "secondary" {
  if (initialSyncCompletedAt) {
    return "success"
  }
  if (tone === "warning") {
    return "warning"
  }
  return "secondary"
}

/** El icono del estado; el color lo pone quien lo contiene. */
function GmailStatusGlyph({
  status,
  className,
}: {
  status: GmailStatus
  className?: string
}) {
  if (status.tone === "warning") {
    return <AlertCircle className={className} aria-hidden="true" />
  }
  if (status.state === "syncing" || status.state === "classifying") {
    return (
      <LoaderCircle
        className={cn("animate-spin", className)}
        aria-hidden="true"
      />
    )
  }
  return <CheckCircle2 className={className} aria-hidden="true" />
}

function IntelligenceMessageDetail({
  messageId,
  open,
  onOpenChange,
}: {
  messageId: string
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { data, isPending, isError, refetch } =
    useIntelligenceMessage(messageId)
  const formatLocale = useFormatLocale()
  const classificationObservations =
    data?.provenance.observations.filter(
      (item) => item.knowledgeType === "EMAIL_CLASSIFICATION"
    ) ?? []
  const lastVerification = data
    ? latestBySequence(data.provenance.verifications)
    : undefined
  const lastClassification = latestBySequence(classificationObservations)
  const titleRef = useRef<HTMLHeadingElement>(null)

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent initialFocus={titleRef}>
        <SheetHeader
          title={data?.subject ?? "Detalle del mensaje"}
          description={
            data
              ? `${data.fromAddress} · ${formatDateTime(data.receivedAt, formatLocale)} · #${shortMessageId(data.id)}`
              : undefined
          }
          titleRef={titleRef}
          titleTabIndex={-1}
          actions={
            <SheetHelpAction sheetKey={INTELLIGENCE_SHEET_KEYS.message} />
          }
        />
        <SheetBody>
          {isPending ? (
            <div className="flex flex-col gap-2 p-2">
              <Skeleton className="h-6 w-2/3" />
              <Skeleton className="h-32 w-full" />
            </div>
          ) : null}
          {!isPending && (isError || !data) ? (
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <AlertCircle aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle>No se pudo cargar el mensaje</EmptyTitle>
                <EmptyDescription>
                  El contenido no está disponible ahora.
                </EmptyDescription>
              </EmptyHeader>
              <Button type="button" onClick={() => void refetch()}>
                <RefreshCw aria-hidden="true" /> Reintentar
              </Button>
            </Empty>
          ) : null}
          {!isPending && !isError && data ? (
            <div className="flex flex-col gap-4 p-2">
              <SummarySection
                title="Resumen"
                subtitle="Qué pasó con este correo, en una línea."
                icon={ShieldCheck}
              >
                <Item variant="plain" className={"border-b border-border/60"}>
                  <ItemMedia variant="icon">
                    <BrainCircuit />
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle>{"Clasificación automática"}</ItemTitle>
                    <ItemDescription className="truncate text-xs">
                      {lastClassification
                        ? `${classificationTypeLabel(lastClassification.payload)} · ${classificationRouteLabel(lastClassification.payload)}`
                        : "Todavía no tiene clasificación automática."}
                    </ItemDescription>
                  </ItemContent>
                </Item>
                <Item variant="plain">
                  <ItemMedia variant="icon">
                    <CheckCircle2 />
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle>{"Revisión de una persona"}</ItemTitle>
                    <ItemDescription className="truncate text-xs">
                      {lastVerification
                        ? `${verificationVerdictLabel(lastVerification.verdict)} por ${verifierActorLabel(lastVerification.verifierRole)} · ${formatDateTime(lastVerification.createdAt, formatLocale)}`
                        : "Todavía sin revisión de una persona."}
                    </ItemDescription>
                  </ItemContent>
                </Item>
              </SummarySection>
              <SummarySection
                title="Detalles técnicos"
                subtitle="Las tres versiones del texto y de dónde salieron."
                icon={FileText}
                collapsible
              >
                <MessageRepresentation
                  title="Canónica"
                  description="Texto normalizado que usa la clasificación."
                  value={data.content?.canonicalBody}
                />
                <MessageRepresentation
                  title="Saneada"
                  description="Sin datos personales que se puedan reutilizar."
                  value={data.content?.sanitizedBody}
                />
                <MessageRepresentation
                  title="Cruda"
                  description="Cuerpo original tal como llegó, con retención limitada."
                  value={data.content?.rawBody}
                  scrolls
                />
              </SummarySection>
              <SummarySection
                title="Clasificación del mensaje"
                subtitle="Propuesta para revisión; no crea movimientos en Finanzas."
              >
                {classificationObservations.map((item) => (
                  <Item
                    key={`classification-${item.sequence}`}
                    variant="plain"
                    className={"border-b border-border/60"}
                  >
                    <ItemMedia variant="icon">
                      <BrainCircuit />
                    </ItemMedia>
                    <ItemContent>
                      <ItemTitle>{`Ruta ${classificationRouteLabel(item.payload)} · ${classificationTypeLabel(item.payload)}`}</ItemTitle>
                      <ItemDescription className="truncate text-xs">
                        {describeClassification(item.payload)}
                      </ItemDescription>
                    </ItemContent>
                  </Item>
                ))}
                {!classificationObservations.length ? (
                  <p className="px-2 text-sm text-muted-foreground">
                    Este mensaje aún no tiene una clasificación.
                  </p>
                ) : null}
              </SummarySection>
              <EmailSignalSection message={data} />
              <SummarySection
                title="Procedencia y verificaciones"
                subtitle="Registros que no se editan ni se borran, ligados al correo original."
              >
                {data.provenance.observations.map((observation) => (
                  <Item
                    key={`observation-${observation.sequence}`}
                    variant="plain"
                    className={"border-b border-border/60"}
                  >
                    <ItemMedia variant="icon">
                      <BrainCircuit />
                    </ItemMedia>
                    <ItemContent>
                      <ItemTitle>{`Observación ${observation.sequence} · ${observationTypeLabel(observation.knowledgeType)}`}</ItemTitle>
                      <ItemDescription className="truncate text-xs">
                        {`${knowledgeScopeLabel(observation.proposedScope)} · ${observation.knowledgeKey}`}
                      </ItemDescription>
                    </ItemContent>
                  </Item>
                ))}
                {data.provenance.verifications.map((verification, index) => (
                  <Item
                    key={`verification-${verification.sequence}`}
                    variant="plain"
                    className={cn(
                      !(index === data.provenance.verifications.length - 1) &&
                        "border-b border-border/60"
                    )}
                  >
                    <ItemMedia variant="icon">
                      <CheckCircle2 />
                    </ItemMedia>
                    <ItemContent>
                      <ItemTitle>{`Verificación ${verification.sequence}`}</ItemTitle>
                      <ItemDescription className="truncate text-xs">
                        {describeVerification({
                          verdict: verification.verdict,
                          verifierRole: verification.verifierRole,
                          isGroundTruth: verification.isGroundTruth,
                          notes: verification.notes,
                          correctedPayload: verification.correctedPayload,
                        })}
                      </ItemDescription>
                    </ItemContent>
                  </Item>
                ))}
                {!data.provenance.observations.length &&
                !data.provenance.verifications.length ? (
                  <p className="px-2 text-sm text-muted-foreground">
                    Este correo aún no tiene observaciones ni verificaciones.
                  </p>
                ) : null}
              </SummarySection>
            </div>
          ) : null}
        </SheetBody>
        <DrawerFooter className={SHEET_FOOTER_CLASS}>
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={() => onOpenChange(false)}
          >
            <X aria-hidden="true" /> Cerrar
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}

function MessageRepresentation({
  title,
  description,
  value,
  scrolls = false,
}: {
  title: string
  description?: string
  value: string | null | undefined
  /** Cuerpos largos o crudos se leen en su propia caja, sin estirar la hoja. */
  scrolls?: boolean
}) {
  return (
    <section className="flex flex-col gap-1">
      <h4 className="text-xs font-medium text-muted-foreground">{title}</h4>
      {description ? (
        <p className="text-xs text-muted-foreground">{description}</p>
      ) : null}
      <pre
        className={cn(
          "rounded-lg bg-muted p-3 font-sans text-sm wrap-break-word whitespace-pre-wrap",
          scrolls && "max-h-80 overflow-auto"
        )}
      >
        {value || "No disponible"}
      </pre>
    </section>
  )
}
