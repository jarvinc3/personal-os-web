"use client"

import { useState } from "react"
import { ReviewLabelFields } from "@/src/modules/intelligence/components/review/review-label-fields"
import {
  canCorrectReviewGroup,
  countLabel,
  pendingOutsideHoldout,
  REVIEW_GROUP_SEMANTIC_TYPES,
  reviewGroupKey,
} from "@/src/modules/intelligence/lib/review/review-groups"
import type {
  AiReviewGroup,
  AiReviewGroupVerdict,
  AiReviewGroupVerificationInput,
  AiReviewGroupVerificationResult,
} from "@/src/modules/intelligence/types/intelligence.types"
import { INTELLIGENCE_SHEET_KEYS } from "@/src/modules/intelligence/constants/sheet-keys"
import { SheetHelpAction } from "@/src/modules/help"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { Drawer, DrawerContent } from "@/src/shared/components/ui/drawer"

import { ReviewGroupBatchDialog } from "./review-group-batch-dialog"
import {
  ReviewGroupBatchResult,
  ReviewGroupBatchSamples,
} from "./review-group-batch-content"
import { ReviewGroupBatchFooter } from "./review-group-batch-footer"
import { useReviewGroupBatchForm } from "./use-review-group-batch-form"

type ReviewGroupBatchSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  group: AiReviewGroup | null
  verification: AiReviewGroupVerificationResult | null
  pending: boolean
  pendingVerdict?: AiReviewGroupVerdict
  onApply: (input: AiReviewGroupVerificationInput) => void
}

/** Remonta el formulario cuando cambia el grupo o llega el resultado. */
export function ReviewGroupBatchSheet(props: ReviewGroupBatchSheetProps) {
  const bodyKey = props.verification
    ? "result"
    : props.group
      ? reviewGroupKey(props.group)
      : "pending"

  return <ReviewGroupBatchSheetBody key={bodyKey} {...props} />
}

function ReviewGroupBatchSheetBody({
  open,
  onOpenChange,
  group,
  verification,
  pending,
  pendingVerdict,
  onApply,
}: ReviewGroupBatchSheetProps) {
  const [requestedVerdict, setRequestedVerdict] =
    useState<AiReviewGroupVerdict | null>(null)
  const form = useReviewGroupBatchForm({ group, onApply })
  const verifiable = group ? pendingOutsideHoldout(group) : 0
  const loading = open && group === null && verification === null

  function confirmBatch() {
    if (!requestedVerdict) {
      return
    }
    form.confirmBatch(requestedVerdict)
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader
          title="Etiquetar grupo"
          description={
            group
              ? `${group.fromAddress} · ${countLabel(group.total, "correo", "correos")}`
              : undefined
          }
          pending={loading}
          actions={
            <SheetHelpAction sheetKey={INTELLIGENCE_SHEET_KEYS.reviewGroup} />
          }
        />
        <SheetBody pending={loading}>
          {verification ? (
            <ReviewGroupBatchResult result={verification} />
          ) : group ? (
            <div className="flex flex-col gap-4">
              <ReviewGroupBatchSamples group={group} verifiable={verifiable} />
              <ReviewLabelFields
                fieldId="review-group"
                relevance={form.values.relevance}
                semanticType={form.values.semanticType}
                routes={form.values.routes}
                semanticTypes={REVIEW_GROUP_SEMANTIC_TYPES}
                relevanceError={form.errors.relevance?.message}
                semanticTypeError={form.errors.semanticType?.message}
                onRelevanceChange={form.setRelevance}
                onSemanticTypeChange={form.selectSemanticType}
                onToggleRoute={form.toggleRoute}
              />
              <p className="text-xs text-muted-foreground">
                Confirmar registra el acierto del sistema sin cambiar etiquetas.
                Corregir exige relevancia o tipo y guarda los dominios marcados
                en todos los pendientes fuera de HOLDOUT.
              </p>
            </div>
          ) : null}

          <ReviewGroupBatchDialog
            requestedVerdict={requestedVerdict}
            group={group}
            verifiable={verifiable}
            pending={pending}
            onRequestChange={setRequestedVerdict}
            onConfirm={confirmBatch}
          />
        </SheetBody>
        {loading ? null : (
          <ReviewGroupBatchFooter
            result={verification !== null}
            verifiable={verifiable}
            canCorrect={canCorrectReviewGroup(form.values)}
            pending={pending}
            pendingVerdict={pendingVerdict}
            onClose={() => onOpenChange(false)}
            onRequest={setRequestedVerdict}
          />
        )}
      </DrawerContent>
    </Drawer>
  )
}
