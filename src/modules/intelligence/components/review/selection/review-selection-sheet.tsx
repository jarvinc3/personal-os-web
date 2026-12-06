"use client"

import { useState } from "react"
import { CheckCircle2Icon, FileTextIcon } from "lucide-react"

import { ReviewLabelFields } from "@/src/modules/intelligence/components/review/review-label-fields"
import { ReviewSelectionConfirmDialog } from "@/src/modules/intelligence/components/review/selection/review-selection-confirm-dialog"
import { ReviewSelectionFooter } from "@/src/modules/intelligence/components/review/selection/review-selection-footer"
import {
  buildReviewSelectionVerification,
  canCorrectReviewSelection,
  REVIEW_SELECTION_DEFAULTS,
  REVIEW_SELECTION_SEMANTIC_TYPES,
  type ReviewSelectionValues,
} from "@/src/modules/intelligence/lib/review/review-selection"
import type { SemanticRoute } from "@/src/modules/intelligence/lib/review/review-labels"
import type { AiReviewSelectionVerificationInput } from "@/src/modules/intelligence/types/intelligence.types"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { INTELLIGENCE_SHEET_KEYS } from "@/src/modules/intelligence/constants/sheet-keys"
import { SheetHelpAction } from "@/src/modules/help"
import { Badge } from "@/src/shared/components/ui/badge"
import { Drawer, DrawerContent } from "@/src/shared/components/ui/drawer"

type ReviewSelectionSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  messageIds: readonly string[]
  holdoutCount: number
  pending: boolean
  pendingVerdict?: "CONFIRMED" | "CORRECTED"
  onApply: (input: AiReviewSelectionVerificationInput) => void
}

export function ReviewSelectionSheet(props: ReviewSelectionSheetProps) {
  return (
    <ReviewSelectionSheetBody key={props.open ? "open" : "closed"} {...props} />
  )
}

function ReviewSelectionSheetBody({
  open,
  onOpenChange,
  messageIds,
  holdoutCount,
  pending,
  pendingVerdict,
  onApply,
}: ReviewSelectionSheetProps) {
  const [values, setValues] = useState<ReviewSelectionValues>(
    REVIEW_SELECTION_DEFAULTS
  )
  const [requestedVerdict, setRequestedVerdict] = useState<
    "CONFIRMED" | "CORRECTED" | null
  >(null)

  function selectSemanticType(
    semanticType: (typeof REVIEW_SELECTION_SEMANTIC_TYPES)[number]
  ) {
    setValues((current) => ({
      ...current,
      semanticType,
      relevance:
        semanticType === "SECURITY_ALERT"
          ? "relevant"
          : semanticType === "SECURITY_OTP"
            ? "irrelevant"
            : "",
    }))
  }

  function toggleRoute(route: SemanticRoute) {
    setValues((current) => ({
      ...current,
      routes: current.routes.includes(route)
        ? current.routes.filter((selected) => selected !== route)
        : [...current.routes, route],
    }))
  }

  function confirmSelection() {
    if (!requestedVerdict) {
      return
    }
    onApply(
      buildReviewSelectionVerification({
        messageIds,
        verdict: requestedVerdict,
        values,
      })
    )
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader
          title="Verificar selección"
          description={`${messageIds.length} correos seleccionados`}
          actions={
            <SheetHelpAction
              sheetKey={INTELLIGENCE_SHEET_KEYS.reviewSelection}
            />
          }
        />
        <SheetBody>
          <div className="flex flex-col gap-4">
            <SummarySection title="Selección" icon={CheckCircle2Icon}>
              <div className="flex flex-wrap items-center gap-2 p-2">
                <Badge variant="secondary">
                  {messageIds.length}{" "}
                  {messageIds.length === 1 ? "correo" : "correos"}
                </Badge>
                {holdoutCount > 0 ? (
                  <Badge variant="warning">
                    {holdoutCount} HOLDOUT como verdad de referencia
                  </Badge>
                ) : null}
                <span className="text-xs text-muted-foreground">
                  La selección se procesa como un solo lote.
                </span>
              </div>
            </SummarySection>

            <SummarySection title="Etiquetas corregidas" icon={FileTextIcon}>
              <ReviewLabelFields
                fieldId="review-selection"
                relevance={values.relevance}
                semanticType={values.semanticType}
                routes={values.routes}
                semanticTypes={REVIEW_SELECTION_SEMANTIC_TYPES}
                onRelevanceChange={(relevance) =>
                  setValues((current) => ({ ...current, relevance }))
                }
                onSemanticTypeChange={selectSemanticType}
                onToggleRoute={toggleRoute}
              />
            </SummarySection>
          </div>

          <ReviewSelectionConfirmDialog
            requestedVerdict={requestedVerdict}
            messageCount={messageIds.length}
            pending={pending}
            onRequestChange={setRequestedVerdict}
            onConfirm={confirmSelection}
          />
        </SheetBody>
        <ReviewSelectionFooter
          pending={pending}
          pendingVerdict={pendingVerdict}
          canCorrect={canCorrectReviewSelection(values)}
          hasSelection={messageIds.length > 0}
          onClose={() => onOpenChange(false)}
          onRequest={setRequestedVerdict}
        />
      </DrawerContent>
    </Drawer>
  )
}
