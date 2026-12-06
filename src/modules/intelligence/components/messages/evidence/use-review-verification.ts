"use client"

import type {
  AiHumanVerificationInput,
  AiReviewSelectionVerificationInput,
} from "@/src/modules/intelligence/types/intelligence.types"
import { reviewSelectionResultLines } from "@/src/modules/intelligence/lib/review/review-selection"
import type { useAiEvidence } from "@/src/modules/intelligence/hooks/review/use-ai-evidence"
import { appToast } from "@/src/shared/lib/feedback/app-toast"

type EvidenceMutations = Pick<
  ReturnType<typeof useAiEvidence>,
  "verifyMutation" | "verifySelectionMutation"
>

type ReviewVerificationOptions = EvidenceMutations & {
  /** Cierra la hoja de revisión después de verificar un correo. */
  onReviewed: () => void
  /** Limpia la selección después de verificar el lote. */
  onSelectionApplied: () => void
  /** Cierra la hoja de selección después de verificar el lote. */
  onCloseSelectionSheet: () => void
}

type VerifyMessageInput = {
  messageId: string
  input: AiHumanVerificationInput
  onVerified?: () => void
}

export function useReviewVerification({
  verifyMutation,
  verifySelectionMutation,
  onReviewed,
  onSelectionApplied,
  onCloseSelectionSheet,
}: ReviewVerificationOptions) {
  async function verifyMessage({
    messageId,
    input,
    onVerified,
  }: VerifyMessageInput) {
    try {
      await verifyMutation.mutateAsync({ messageId, input })
      appToast.success({ text1: "Verificación guardada" })
      onVerified?.()
    } catch (error) {
      appToast.error({
        text1: "No se pudo guardar la verificación",
        text2: error instanceof Error ? error.message : "Inténtalo otra vez.",
      })
    }
  }

  function submitVerification(
    messageId: string,
    input: AiHumanVerificationInput
  ) {
    void verifyMessage({ messageId, input, onVerified: onReviewed })
  }

  async function verifySelection(input: AiReviewSelectionVerificationInput) {
    try {
      const selectionResult = await verifySelectionMutation.mutateAsync(input)
      onSelectionApplied()
      onCloseSelectionSheet()
      appToast.success({
        text1: "Selección verificada",
        text2: reviewSelectionResultLines(selectionResult).join(" · "),
      })
    } catch (error) {
      appToast.error({
        text1: "No se pudo verificar la selección",
        text2: error instanceof Error ? error.message : "Inténtalo otra vez.",
      })
    }
  }

  return { verifyMessage, submitVerification, verifySelection }
}
