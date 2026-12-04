"use client"

import { IntelligenceMessageContent } from "@/src/modules/intelligence/components/intelligence-message-content"
import { INTELLIGENCE_SHEET_KEYS } from "@/src/modules/intelligence/constants/sheet-keys"
import { useIntelligenceMessage } from "@/src/modules/intelligence/hooks/use-intelligence"
import { shortMessageId } from "@/src/modules/intelligence/message-id"
import { useFormatLocale } from "@/src/modules/settings/hooks/use-format-locale"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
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
import { SheetHelpAction } from "@/src/modules/help"
import { formatDateTime } from "@/src/shared/lib/date-format"
import { AlertCircle, RefreshCw, X } from "lucide-react"
import { useRef } from "react"

type IntelligenceMessageDetailProps = {
  messageId: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** Drawer with the message summary, classification and provenance. */
export function IntelligenceMessageDetail({
  messageId,
  open,
  onOpenChange,
}: IntelligenceMessageDetailProps) {
  const { data, isPending, isError, refetch } =
    useIntelligenceMessage(messageId)
  const formatLocale = useFormatLocale()
  const titleRef = useRef<HTMLHeadingElement>(null)
  const failed = !isPending && (isError || !data)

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
          {failed ? (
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
            <IntelligenceMessageContent data={data} />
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
