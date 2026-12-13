"use client"

import { apiDelete, apiPatch, apiPost } from "@/src/config/api-client"
import {
  invalidateFinancePositionLists,
  invalidateFinancePositions,
} from "@/src/modules/finance/shared/hooks/accounts/use-balance-sheet"
import type {
  CreateCardPaymentBody,
  CreateTransactionBody,
  CreateTransferBody,
  UpdateTransactionBody,
} from "@/src/modules/finance/shared/lib/ledger/ledger-payloads"
import type {
  FinanceTransaction,
  FinanceTransferResult,
} from "@/src/modules/finance/shared/types/entities.types"
import {
  type DeletionRequest,
  deletionPath,
} from "@/src/modules/finance/shared/lib/query/permanent-deletion"
import { API_ENDPOINTS } from "@/src/shared/constants/api-endpoints"
import { useMutation, useQueryClient } from "@tanstack/react-query"

function invalidateLedger(queryClient: ReturnType<typeof useQueryClient>) {
  invalidateFinancePositions(queryClient)
}

export function useCreateTransaction() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: CreateTransactionBody) =>
      apiPost<FinanceTransaction>(API_ENDPOINTS.FINANCE.TRANSACTIONS, body),
    onSuccess: () => invalidateLedger(queryClient),
  })
}

export function useUpdateTransaction() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpdateTransactionBody }) =>
      apiPatch<FinanceTransaction>(API_ENDPOINTS.FINANCE.TRANSACTION(id), body),
    onSuccess: () => invalidateLedger(queryClient),
  })
}

export function useCreateTransfer() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: CreateTransferBody) =>
      apiPost<FinanceTransferResult>(API_ENDPOINTS.FINANCE.TRANSFERS, body),
    onSuccess: () => invalidateLedger(queryClient),
  })
}

export function useCreateCardPayment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: CreateCardPaymentBody) =>
      apiPost<FinanceTransferResult>(API_ENDPOINTS.FINANCE.CARD_PAYMENTS, body),
    onSuccess: () => invalidateLedger(queryClient),
  })
}

export function useUpdateTransfer() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: CreateTransferBody }) =>
      apiPatch<{ success: boolean }>(API_ENDPOINTS.FINANCE.TRANSFER(id), body),
    onSuccess: () => invalidateLedger(queryClient),
  })
}

export function useUnconfirmTransfer() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) =>
      apiPost<{ success: boolean }>(
        API_ENDPOINTS.FINANCE.TRANSFER_UNCONFIRM(id)
      ),
    onSuccess: () => invalidateLedger(queryClient),
  })
}

export function useConfirmTransfer() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) =>
      apiPost<{ success: boolean }>(API_ENDPOINTS.FINANCE.TRANSFER_CONFIRM(id)),
    onSuccess: () => invalidateLedger(queryClient),
  })
}

export function useReverseTransfer() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) =>
      apiPost<{ success: boolean }>(API_ENDPOINTS.FINANCE.TRANSFER_REVERSE(id)),
    onSuccess: () => invalidateLedger(queryClient),
  })
}

export function useConfirmTransaction() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) =>
      apiPost<FinanceTransaction>(
        API_ENDPOINTS.FINANCE.TRANSACTION_CONFIRM(id)
      ),
    onSuccess: () => invalidateLedger(queryClient),
  })
}

export function useUnconfirmTransaction() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) =>
      apiPost<FinanceTransaction>(
        API_ENDPOINTS.FINANCE.TRANSACTION_UNCONFIRM(id)
      ),
    onSuccess: () => invalidateLedger(queryClient),
  })
}

export function useReverseTransaction() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) =>
      apiPost<FinanceTransaction>(
        API_ENDPOINTS.FINANCE.TRANSACTION_REVERSE(id)
      ),
    onSuccess: () => invalidateLedger(queryClient),
  })
}

export function useDeleteTransaction() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, permanent }: DeletionRequest) =>
      apiDelete(
        deletionPath({ path: API_ENDPOINTS.FINANCE.TRANSACTION(id), permanent })
      ),
    onSuccess: () => invalidateFinancePositionLists(queryClient),
  })
}

export function useRestoreTransaction() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) =>
      apiPost<{ success: boolean }>(
        API_ENDPOINTS.FINANCE.TRANSACTION_RESTORE(id)
      ),
    onSuccess: () => invalidateLedger(queryClient),
  })
}

export function useMergeTransaction() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, intoId }: { id: string; intoId: string }) =>
      apiPost<{ success: boolean }>(
        API_ENDPOINTS.FINANCE.TRANSACTION_MERGE(id),
        { intoId }
      ),
    onSuccess: () => invalidateLedger(queryClient),
  })
}

export function useMarkNotDuplicate() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) =>
      apiPost<{ success: boolean }>(
        API_ENDPOINTS.FINANCE.TRANSACTION_NOT_DUPLICATE(id)
      ),
    onSuccess: () => invalidateLedger(queryClient),
  })
}
