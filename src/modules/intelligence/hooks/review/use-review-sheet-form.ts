"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect } from "react"
import { useForm, useWatch, type UseFormReturn } from "react-hook-form"

import { useReviewShortcutListener } from "@/src/modules/intelligence/hooks/review/use-review-shortcuts"
import {
  buildCorrection,
  REVIEW_FORM_DEFAULTS,
  reviewFormSchema,
  type ReviewFormValues,
  type SemanticRoute,
  type SemanticType,
} from "@/src/modules/intelligence/lib/review/review-labels"
import type { ReviewShortcut } from "@/src/modules/intelligence/lib/review/review-shortcuts"
import type { AiHumanVerificationInput } from "@/src/modules/intelligence/types/intelligence.types"

export type ReviewSheetShortcuts = {
  onNext: () => void
  onPrevious: () => void
}

type ReviewSheetFormOptions = {
  open: boolean
  messageId: string | null
}

const TRANSACTION_SEMANTIC_TYPES = new Set([
  "FIN_TRANSACTION",
  "PURCHASE_RECEIPT",
  "SUBSCRIPTION_BILLING",
])

const TRANSACTION_FIELDS = [
  "amount",
  "currency",
  "transactionDate",
  "direction",
  "merchant",
  "bankReference",
  "last4",
] as const

export function useReviewSheetForm({
  open,
  messageId,
}: ReviewSheetFormOptions) {
  const form = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewFormSchema),
    mode: "onTouched",
    defaultValues: REVIEW_FORM_DEFAULTS,
  })
  const values = useWatch({ control: form.control })
  const semanticType = values.semanticType ?? ""
  const selectedRoutes = values.routes ?? []
  const hasTransaction = TRANSACTION_SEMANTIC_TYPES.has(semanticType)
  const canCorrect = reviewFormSchema.safeParse(values).success
  const { reset, resetField, setValue } = form

  useEffect(() => {
    if (open) {
      reset(REVIEW_FORM_DEFAULTS)
    }
  }, [messageId, open, reset])

  function selectSemanticType(value: SemanticType) {
    setValue("semanticType", value, { shouldValidate: true, shouldDirty: true })
    if (value === "SECURITY_ALERT" || value === "SECURITY_OTP") {
      setValue(
        "relevance",
        value === "SECURITY_ALERT" ? "relevant" : "irrelevant"
      )
    } else if (
      semanticType === "SECURITY_ALERT" ||
      semanticType === "SECURITY_OTP"
    ) {
      resetField("relevance")
    }
    if (value !== "FIN_TRANSACTION") {
      resetField("kind")
    }
    if (!TRANSACTION_SEMANTIC_TYPES.has(value)) {
      for (const field of TRANSACTION_FIELDS) {
        resetField(field)
      }
    }
  }

  function toggleRoute(route: SemanticRoute) {
    setValue(
      "routes",
      selectedRoutes.includes(route)
        ? selectedRoutes.filter((selected) => selected !== route)
        : [...selectedRoutes, route],
      { shouldDirty: true, shouldValidate: true }
    )
  }

  return {
    form,
    values,
    semanticType,
    selectedRoutes,
    hasTransaction,
    canCorrect,
    selectSemanticType,
    toggleRoute,
  }
}

type ReviewSheetSubmitOptions = {
  open: boolean
  messageId: string | null
  canCorrect: boolean
  form: UseFormReturn<ReviewFormValues>
  shortcuts?: ReviewSheetShortcuts
  onSubmit: (messageId: string, input: AiHumanVerificationInput) => void
}

export function useReviewSheetSubmit({
  open,
  messageId,
  canCorrect,
  form,
  shortcuts,
  onSubmit,
}: ReviewSheetSubmitOptions): {
  submit: (verdict: AiHumanVerificationInput["verdict"]) => void
} {
  const fieldId = messageId ?? "review"
  const { getValues } = form

  function submit(verdict: AiHumanVerificationInput["verdict"]) {
    if (!messageId) {
      return
    }
    const values = getValues()
    if (verdict === "CORRECTED") {
      if (canCorrect) {
        onSubmit(messageId, buildCorrection(values))
      }
      return
    }
    onSubmit(messageId, {
      verdict,
      ...(values.notes.trim() ? { notes: values.notes.trim() } : {}),
    })
  }

  function focusField(fieldName: string) {
    document.getElementById(fieldName)?.focus()
  }

  function handleShortcut(shortcut: ReviewShortcut) {
    if (shortcut === "next") {
      shortcuts?.onNext()
      return
    }
    if (shortcut === "previous") {
      shortcuts?.onPrevious()
      return
    }
    if (shortcut === "confirm") {
      submit("CONFIRMED")
      return
    }
    if (shortcut === "correct") {
      if (!canCorrect) {
        focusField(`semantic-${fieldId}`)
        return
      }
      submit("CORRECTED")
      return
    }
    if (!getValues().notes.trim()) {
      focusField(`notes-${fieldId}`)
      return
    }
    submit("REJECTED")
  }

  useReviewShortcutListener({
    enabled: open && shortcuts !== undefined,
    onShortcut: handleShortcut,
  })

  return { submit }
}
