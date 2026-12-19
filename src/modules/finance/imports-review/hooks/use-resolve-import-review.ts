"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"

import { apiPost } from "@/src/config/api-client"
import type { ImportReviewResolution } from "@/src/modules/finance/imports-review/lib/import-review-actions"
import type { ImportReviewResolveBody } from "@/src/modules/finance/imports-review/lib/import-review-resolve-body"
import { invalidateFinancePositions } from "@/src/modules/finance/shared/hooks/accounts/use-balance-sheet"
import { FINANCE_IMPORTS_REVIEW_QUERY_KEY } from "@/src/modules/finance/shared/types/api.types"
import { API_ENDPOINTS } from "@/src/shared/constants/api-endpoints"

type ResolveImportReviewInput = {
  importId: string
  body: ImportReviewResolveBody
}

export function useResolveImportReview() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ importId, body }: ResolveImportReviewInput) =>
      apiPost<ImportReviewResolution>(
        API_ENDPOINTS.FINANCE.IMPORT_REVIEW_RESOLVE(importId),
        body
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: FINANCE_IMPORTS_REVIEW_QUERY_KEY,
      })
      invalidateFinancePositions(queryClient)
    },
  })
}
