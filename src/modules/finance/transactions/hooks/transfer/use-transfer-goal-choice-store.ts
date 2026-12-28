import { create } from "zustand"

import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"

export type TransferGoalChoiceRequest = {
  goalIds: readonly string[]
  transferGroupId: string
  payment: { amount: string; transactionDate: string }
  display: FinanceMoneyDisplay
}

type TransferGoalChoiceState = {
  request: TransferGoalChoiceRequest | null
  requestId: number
  requestChoice: (request: TransferGoalChoiceRequest) => void
  clearChoice: () => void
}

export const useTransferGoalChoiceStore = create<TransferGoalChoiceState>(
  (set) => ({
    request: null,
    requestId: 0,
    requestChoice: (request) =>
      set((state) => ({
        request,
        requestId: state.requestId + 1,
      })),
    clearChoice: () => set({ request: null }),
  })
)
