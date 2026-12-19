"use client"

import { appToast } from "@/src/shared/lib/feedback/app-toast"
import {
  IMPORT_REVIEW_ACTIONS,
  importReviewSuccessMessage,
} from "@/src/modules/finance/imports-review/lib/import-review-actions"
import {
  buildImportReviewResolveBody,
  type ImportReviewResolveBody,
} from "@/src/modules/finance/imports-review/lib/import-review-resolve-body"
import {
  importReviewPendingFailure,
  importReviewReasonLabel,
} from "@/src/modules/finance/imports-review/lib/import-review-view"
import { useImportReviewSelection } from "@/src/modules/finance/imports-review/hooks/use-import-review-selection"
import { useResolveImportReview } from "@/src/modules/finance/imports-review/hooks/use-resolve-import-review"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import type { ImportReviewItem } from "@/src/modules/finance/shared/types/entities.types"

type SubmissionResult = "ok" | "pending" | "error"

export function useImportReviewResolution(
  item: ImportReviewItem,
  onClose: () => void
) {
  const selection = useImportReviewSelection(item)
  const mutation = useResolveImportReview()

  async function submitBody(
    body: ImportReviewResolveBody
  ): Promise<SubmissionResult> {
    try {
      await mutation.mutateAsync({ importId: item.id, body })
      appToast.success({ text1: importReviewSuccessMessage(body.action) })
      onClose()
      return "ok"
    } catch (error) {
      const failure = importReviewPendingFailure(error)
      if (failure) {
        selection.setPendingFailure(failure)
        appToast.error({
          text1: "El import sigue en revisión",
          text2: importReviewReasonLabel(failure.reason),
        })
        return "pending"
      }
      appToast.error({ text1: financeErrorMessage(error) })
      return "error"
    }
  }

  async function runPrimary(): Promise<void> {
    if (!selection.primaryBody) {
      return
    }
    if (!selection.primaryBody.ok) {
      appToast.error({ text1: selection.primaryBody.error })
      return
    }
    await submitBody(selection.primaryBody.body)
  }

  async function runDiscard(): Promise<void> {
    const payload = buildImportReviewResolveBody({
      action: IMPORT_REVIEW_ACTIONS.discard,
      reason: selection.discardReason,
    })
    if (!payload.ok) {
      appToast.error({ text1: payload.error })
      return
    }
    const result = await submitBody(payload.body)
    if (result === "pending") {
      selection.setDiscardOpen(false)
      selection.setDiscardReason("")
    }
  }

  function changeDiscardOpen(nextOpen: boolean) {
    if (mutation.isPending) {
      return
    }
    selection.setDiscardOpen(nextOpen)
    if (!nextOpen) {
      selection.setDiscardReason("")
    }
  }

  return {
    ...selection,
    isPending: mutation.isPending,
    runPrimary,
    runDiscard,
    changeDiscardOpen,
  }
}
