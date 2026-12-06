import { shortMessageId } from "@/src/modules/intelligence/lib/messages/message-id"
import { cleanPreviewText } from "@/src/modules/intelligence/lib/messages/preview-text"
import type { AiReviewQueueItem } from "@/src/modules/intelligence/types/intelligence.types"
import { useFormatLocale } from "@/src/modules/settings/hooks/use-format-locale"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Badge } from "@/src/shared/components/ui/badge"
import { Button } from "@/src/shared/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { Skeleton } from "@/src/shared/components/ui/skeleton"
import { formatDateTime } from "@/src/shared/lib/format/date-format"
import { AlertCircle, FileText, RefreshCw } from "lucide-react"

type ReviewPreviewProps = {
  messageId: string | null
  partition?: AiReviewQueueItem["partition"]
  isPending: boolean
  isError: boolean
  subject?: string
  fromAddress?: string
  receivedAt?: string
  sanitizedBody?: string | null
  rawBody?: string | null
  onRetry: () => void
}

export function ReviewPreview({
  messageId,
  partition,
  isPending,
  isError,
  subject,
  fromAddress,
  receivedAt,
  sanitizedBody,
  rawBody,
  onRetry,
}: ReviewPreviewProps) {
  const formatLocale = useFormatLocale()
  if (isPending) {
    return (
      <div className="flex flex-col gap-2" aria-label="Cargando el correo">
        <Skeleton className="h-6 w-2/3" />
        <Skeleton className="h-40 w-full" />
      </div>
    )
  }

  if (isError) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <AlertCircle aria-hidden="true" />
          </EmptyMedia>
          <EmptyTitle>No se pudo cargar el correo</EmptyTitle>
          <EmptyDescription>
            La vista previa no está disponible ahora.
          </EmptyDescription>
        </EmptyHeader>
        <Button type="button" onClick={onRetry}>
          <RefreshCw data-icon="inline-start" /> Reintentar
        </Button>
      </Empty>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          {partition ? (
            <Badge variant={partition === "HOLDOUT" ? "warning" : "secondary"}>
              {partition}
            </Badge>
          ) : null}
          {messageId ? (
            <span className="font-mono text-xs text-muted-foreground">
              #{shortMessageId(messageId)}
            </span>
          ) : null}
        </div>
        <p className="text-sm font-medium wrap-break-word">
          {subject || "(sin asunto)"}
        </p>
        <p className="text-xs wrap-break-word text-muted-foreground">
          {fromAddress} ·{" "}
          {receivedAt ? formatDateTime(receivedAt, formatLocale) : ""}
        </p>
      </div>
      {partition === "HOLDOUT" ? (
        <p className="text-xs text-muted-foreground">
          Esta verificación quedará marcada como verdad de referencia.
        </p>
      ) : null}
      <div className="max-h-52 overflow-auto rounded-lg bg-muted p-3 text-sm wrap-break-word whitespace-pre-wrap md:max-h-96">
        {cleanPreviewText(sanitizedBody ?? null) || "Sin contenido"}
      </div>
      <SummarySection
        title="Cruda (retención limitada)"
        icon={FileText}
        collapsible
      >
        <pre className="max-h-60 overflow-auto rounded-lg bg-muted p-3 font-sans text-sm wrap-break-word whitespace-pre-wrap">
          {rawBody || "No disponible"}
        </pre>
      </SummarySection>
    </div>
  )
}
