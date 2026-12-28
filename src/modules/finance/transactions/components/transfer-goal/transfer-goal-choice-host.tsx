"use client"

import { useEffect, useRef } from "react"

import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import {
  useCreateSavingsGoalContribution,
  useSavingsGoals,
} from "@/src/modules/finance/shared/hooks/planning/use-savings-goals"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { TransferGoalChoiceSheet } from "@/src/modules/finance/transactions/components/transfer-goal/transfer-goal-choice-sheet"
import { useTransferGoalChoiceStore } from "@/src/modules/finance/transactions/hooks/transfer/use-transfer-goal-choice-store"
import {
  suggestedGoalsInOrder,
  transferGoalContributionBody,
} from "@/src/modules/finance/transactions/lib/transfer/transfer-goal-suggestion"
import { useEventSheet } from "@/src/shared/hooks/use-event-sheet"
import { appToast } from "@/src/shared/lib/feedback/app-toast"

export function TransferGoalChoiceHost() {
  const request = useTransferGoalChoiceStore((state) => state.request)
  const requestId = useTransferGoalChoiceStore((state) => state.requestId)
  const clearChoice = useTransferGoalChoiceStore((state) => state.clearChoice)
  const sheet = useEventSheet(FINANCE_SHEET_KEYS.transferGoalChoice)
  const goalsQuery = useSavingsGoals(sheet.open && request !== null)
  const addAllocation = useCreateSavingsGoalContribution()
  const openSheetRef = useRef(sheet.openSheet)
  const openedRequestRef = useRef(0)

  useEffect(() => {
    openSheetRef.current = sheet.openSheet
  }, [sheet.openSheet])

  useEffect(() => {
    if (!request || requestId === 0 || openedRequestRef.current === requestId) {
      return
    }
    openedRequestRef.current = requestId
    openSheetRef.current()
  }, [request, requestId])

  useEffect(() => {
    return () => {
      clearChoice()
    }
  }, [clearChoice])

  if (!request) {
    return null
  }

  const goals = suggestedGoalsInOrder(goalsQuery.data ?? [], request.goalIds)

  function onOpenChange(open: boolean) {
    if (open) {
      sheet.openSheet()
      return
    }
    sheet.closeSheet()
  }

  function selectGoal(goalId: string) {
    if (!request || addAllocation.isPending) {
      return
    }
    const allocation = transferGoalContributionBody({
      transferGroupId: request.transferGroupId,
      payment: request.payment,
    })
    if (!allocation.ok) {
      appToast.error({ text1: allocation.error })
      return
    }
    addAllocation.mutate(
      { goalId, body: allocation.body },
      {
        onSuccess: () => {
          sheet.closeSheet()
        },
        onError: (error) => {
          appToast.error({ text1: financeErrorMessage(error) })
        },
      }
    )
  }

  return (
    <TransferGoalChoiceSheet
      open={sheet.open}
      onOpenChange={onOpenChange}
      goals={goals}
      display={request.display}
      pending={sheet.open && goalsQuery.isPending}
      onSelect={selectGoal}
    />
  )
}
