"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch } from "react-hook-form"

import {
  buildReviewGroupVerification,
  REVIEW_GROUP_BATCH_DEFAULTS,
  reviewGroupBatchSchema,
  type ReviewGroupBatchValues,
  type ReviewGroupSemanticType,
} from "@/src/modules/intelligence/lib/review/review-groups"
import type { SemanticRoute } from "@/src/modules/intelligence/lib/review/review-labels"
import type {
  AiReviewGroup,
  AiReviewGroupVerdict,
  AiReviewGroupVerificationInput,
} from "@/src/modules/intelligence/types/intelligence.types"

type ReviewGroupBatchFormOptions = {
  group: AiReviewGroup | null
  onApply: (input: AiReviewGroupVerificationInput) => void
}

export function useReviewGroupBatchForm({
  group,
  onApply,
}: ReviewGroupBatchFormOptions) {
  const {
    control,
    resetField,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<ReviewGroupBatchValues>({
    resolver: zodResolver(reviewGroupBatchSchema),
    mode: "onTouched",
    defaultValues: REVIEW_GROUP_BATCH_DEFAULTS,
  })
  const watched = useWatch({ control })
  const values: ReviewGroupBatchValues = {
    relevance: watched.relevance ?? "",
    semanticType: watched.semanticType ?? "",
    routes: watched.routes ?? [],
  }

  function selectSemanticType(value: ReviewGroupSemanticType) {
    setValue("semanticType", value, { shouldDirty: true, shouldValidate: true })
    if (value === "SECURITY_ALERT") {
      setValue("relevance", "relevant")
      return
    }
    if (value === "SECURITY_OTP") {
      setValue("relevance", "irrelevant")
      return
    }
    resetField("relevance")
  }

  function toggleRoute(route: SemanticRoute) {
    const routes = values.routes
    setValue(
      "routes",
      routes.includes(route)
        ? routes.filter((selected) => selected !== route)
        : [...routes, route],
      { shouldDirty: true, shouldValidate: true }
    )
  }

  function setRelevance(relevance: ReviewGroupBatchValues["relevance"]) {
    setValue("relevance", relevance, { shouldDirty: true })
  }

  function confirmBatch(verdict: AiReviewGroupVerdict) {
    if (!group) {
      return
    }
    onApply(
      buildReviewGroupVerification({
        group,
        verdict,
        values: getValues(),
      })
    )
  }

  return {
    values,
    errors,
    selectSemanticType,
    toggleRoute,
    setRelevance,
    confirmBatch,
  }
}
