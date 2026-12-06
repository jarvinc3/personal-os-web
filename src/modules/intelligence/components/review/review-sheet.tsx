"use client"

import type { ReactNode } from "react"

import {
  useReviewSheetForm,
  useReviewSheetSubmit,
  type ReviewSheetShortcuts,
} from "@/src/modules/intelligence/hooks/review/use-review-sheet-form"
import { useIntelligenceMessage } from "@/src/modules/intelligence/hooks/use-intelligence"
import { shortMessageId } from "@/src/modules/intelligence/lib/messages/message-id"
import { SEMANTIC_TYPES } from "@/src/modules/intelligence/lib/review/review-labels"
import type {
  AiHumanVerificationInput,
  AiReviewQueueItem,
} from "@/src/modules/intelligence/types/intelligence.types"
import { INTELLIGENCE_SHEET_KEYS } from "@/src/modules/intelligence/constants/sheet-keys"
import { useFormatLocale } from "@/src/modules/settings/hooks/use-format-locale"
import { SheetHelpAction } from "@/src/modules/help"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { WIDE_SHEET_CONTENT_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { Button } from "@/src/shared/components/ui/button"
import { Drawer, DrawerContent } from "@/src/shared/components/ui/drawer"
import { FieldGroup } from "@/src/shared/components/ui/field"
import { formatDateTime } from "@/src/shared/lib/format/date-format"
import { X } from "lucide-react"

import { ReviewLabelFields } from "@/src/modules/intelligence/components/review/review-label-fields"
import { ReviewNotesField } from "@/src/modules/intelligence/components/review/review-notes-field"
import { ReviewPreview } from "@/src/modules/intelligence/components/review/review-preview"
import { ReviewSheetFooter } from "@/src/modules/intelligence/components/review/review-sheet-footer"
import { ReviewShortcutHelp } from "@/src/modules/intelligence/components/review/review-shortcut-help"
import { ReviewTransactionFields } from "@/src/modules/intelligence/components/review/review-transaction-fields"

type ReviewSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  messageId: string | null
  partition?: AiReviewQueueItem["partition"]
  pendingVerdict?: AiHumanVerificationInput["verdict"]
  onSubmit: (messageId: string, input: AiHumanVerificationInput) => void
  /** Posición y navegación encima del formulario, en el modo foco. */
  formHeader?: ReactNode
  /** Activa los atajos de teclado y su ayuda visible. */
  shortcuts?: ReviewSheetShortcuts
  closeLabel?: string
}

export function ReviewSheet({
  open,
  onOpenChange,
  messageId,
  partition,
  pendingVerdict,
  onSubmit,
  formHeader,
  shortcuts,
  closeLabel = "Cerrar sin verificar",
}: ReviewSheetProps) {
  const formatLocale = useFormatLocale()
  const messageQuery = useIntelligenceMessage(messageId)
  const message = messageQuery.data
  const {
    form,
    values,
    semanticType,
    selectedRoutes,
    hasTransaction,
    canCorrect,
    selectSemanticType,
    toggleRoute,
  } = useReviewSheetForm({ open, messageId })
  const { submit } = useReviewSheetSubmit({
    open,
    messageId,
    canCorrect,
    form,
    shortcuts,
    onSubmit,
  })
  const fieldId = messageId ?? "review"
  const errors = form.formState.errors

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className={WIDE_SHEET_CONTENT_CLASS}>
        <SheetHeader
          title={message?.subject || "Revisar correo"}
          description={
            message
              ? `${message.fromAddress} · ${formatDateTime(message.receivedAt, formatLocale)} · #${shortMessageId(message.id)}`
              : undefined
          }
          actions={
            <>
              <SheetHelpAction sheetKey={INTELLIGENCE_SHEET_KEYS.review} />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={closeLabel}
                onClick={() => onOpenChange(false)}
              >
                <X aria-hidden="true" />
              </Button>
            </>
          }
        />
        <SheetBody>
          <div className="flex flex-col gap-4 md:grid md:grid-cols-2 md:items-start">
            <ReviewPreview
              messageId={messageId}
              partition={partition}
              isPending={messageQuery.isPending}
              isError={messageQuery.isError}
              subject={message?.subject}
              fromAddress={message?.fromAddress}
              receivedAt={message?.receivedAt}
              sanitizedBody={message?.content?.sanitizedBody}
              rawBody={message?.content?.rawBody}
              onRetry={() => void messageQuery.refetch()}
            />
            <div className="flex flex-col gap-3">
              {formHeader}
              {shortcuts ? <ReviewShortcutHelp /> : null}
              <FieldGroup className="gap-3">
                <ReviewLabelFields
                  fieldId={fieldId}
                  relevance={values.relevance ?? ""}
                  semanticType={semanticType}
                  routes={selectedRoutes}
                  semanticTypes={SEMANTIC_TYPES}
                  relevanceError={errors.relevance?.message}
                  semanticTypeError={errors.semanticType?.message}
                  onRelevanceChange={(relevance) =>
                    form.setValue("relevance", relevance, { shouldDirty: true })
                  }
                  onSemanticTypeChange={selectSemanticType}
                  onToggleRoute={toggleRoute}
                />
                {hasTransaction ? (
                  <ReviewTransactionFields
                    fieldId={fieldId}
                    semanticType={semanticType}
                    values={values}
                    form={form}
                  />
                ) : null}
                <ReviewNotesField fieldId={fieldId} form={form} />
              </FieldGroup>
            </div>
          </div>
        </SheetBody>
        <ReviewSheetFooter
          pendingVerdict={pendingVerdict}
          canCorrect={canCorrect}
          notes={values.notes ?? ""}
          onSubmit={submit}
        />
      </DrawerContent>
    </Drawer>
  )
}
