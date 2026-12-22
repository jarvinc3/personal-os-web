"use client"

import Link from "next/link"
import { useQuery } from "@tanstack/react-query"
import { ChevronRightIcon, GitBranchIcon, MailIcon } from "lucide-react"

import { apiGet } from "@/src/config/api-client"
import type { AiEmailMessageDetail } from "@/src/modules/intelligence"
import { useFormatLocale } from "@/src/modules/settings/hooks/use-format-locale"
import { DetailField } from "@/src/modules/finance/transactions/components/transaction-detail/detail-field"
import {
  sourceEmailDetailHref,
  transactionSignalTrace,
} from "@/src/modules/finance/transactions/lib/transaction/transaction-signal-trace"
import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { Skeleton } from "@/src/shared/components/ui/skeleton"
import { LinkPendingOverlay } from "@/src/shared/components/shell/navigation-pending"
import { API_ENDPOINTS } from "@/src/shared/constants/api-endpoints"
import { formatDateTime } from "@/src/shared/lib/format/date-format"

const TRACE_NOT_AVAILABLE = "No disponible"
const EMAIL_FALLBACK_TITLE = "No se pudo cargar el correo"
const EMAIL_FALLBACK_DESCRIPTION = "Abre el correo para ver el detalle."

/** Mismo cache y contrato que `useIntelligenceMessage` del módulo intelligence. */
function useSourceEmailMessage(messageId: string) {
  return useQuery({
    queryKey: ["intelligence", "message", messageId],
    queryFn: ({ signal }) =>
      apiGet<AiEmailMessageDetail>(
        API_ENDPOINTS.INTELLIGENCE.MESSAGE(messageId),
        signal
      ),
    enabled: Boolean(messageId),
  })
}

function SourceEmailTraceContent({
  isPending,
  message,
  receivedLabel,
}: {
  isPending: boolean
  message: AiEmailMessageDetail | undefined
  receivedLabel: string
}) {
  if (isPending) {
    return (
      <ItemContent>
        <Skeleton className="h-4 w-3/5" aria-hidden />
        <Skeleton className="h-3 w-2/5" aria-hidden />
      </ItemContent>
    )
  }
  if (!message) {
    return (
      <ItemContent>
        <ItemTitle className="line-clamp-2 w-full text-sm font-medium">
          {EMAIL_FALLBACK_TITLE}
        </ItemTitle>
        <ItemDescription className="text-xs">
          {EMAIL_FALLBACK_DESCRIPTION}
        </ItemDescription>
      </ItemContent>
    )
  }
  return (
    <ItemContent>
      <ItemTitle className="line-clamp-2 w-full text-sm font-medium">
        {message.subject.trim() || "Correo sin asunto"}
      </ItemTitle>
      <ItemDescription className="truncate text-xs">
        {message.fromAddress}
        {receivedLabel ? ` · ${receivedLabel}` : ""}
      </ItemDescription>
    </ItemContent>
  )
}

function SourceEmailTraceItem({
  messageId,
  transactionId,
}: {
  messageId: string
  transactionId: string
}) {
  const messageQuery = useSourceEmailMessage(messageId)
  const locale = useFormatLocale()
  const message = messageQuery.data
  const receivedLabel = message
    ? formatDateTime(message.receivedAt, locale)
    : ""

  return (
    <Item
      variant="default"
      className="px-3 py-2"
      render={<Link href={sourceEmailDetailHref(messageId, transactionId)} />}
    >
      <ItemMedia variant="icon">
        <MailIcon aria-hidden />
      </ItemMedia>
      <SourceEmailTraceContent
        isPending={messageQuery.isPending}
        message={message}
        receivedLabel={receivedLabel}
      />
      <ItemActions>
        <span className="text-sm font-semibold">Ver correo</span>
        <ChevronRightIcon className="size-4 shrink-0" aria-hidden />
        <LinkPendingOverlay />
      </ItemActions>
    </Item>
  )
}

export function TransactionSignalTrace({
  transaction,
}: {
  transaction: FinanceTransaction
}) {
  const trace = transactionSignalTrace(transaction.aiMetadata)

  if (!trace.signalId && !trace.sourceEmailMessageId) {
    return null
  }

  return (
    <SummarySection
      title="Trazabilidad"
      icon={GitBranchIcon}
      collapsible
      defaultOpen={false}
    >
      <div className="flex flex-col gap-3 p-1">
        <DetailField
          label="Correo de origen"
          variant={trace.sourceEmailMessageId ? "plain" : "boxed"}
        >
          {trace.sourceEmailMessageId ? (
            <SourceEmailTraceItem
              messageId={trace.sourceEmailMessageId}
              transactionId={transaction.id}
            />
          ) : (
            <span className="text-sm text-muted-foreground">
              {TRACE_NOT_AVAILABLE}
            </span>
          )}
        </DetailField>
      </div>
    </SummarySection>
  )
}
