"use client"

import type { UseFormHandleSubmit } from "react-hook-form"

import {
  useCreateSavingsGoalContribution,
  useSavingsGoals,
} from "@/src/modules/finance/shared/hooks/planning/use-savings-goals"
import {
  useCreateTransfer,
  useUpdateTransfer,
} from "@/src/modules/finance/shared/hooks/transactions/use-transactions"
import { wallClockToIso } from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import {
  buildCreateTransferBody,
  splitLedgerTarget,
} from "@/src/modules/finance/shared/lib/ledger/ledger-payloads"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import type {
  FinanceSavingsGoal,
  FinanceTransaction,
  FinanceTransferResult,
} from "@/src/modules/finance/shared/types/entities.types"
import {
  useTransferGoalChoiceStore,
  type TransferGoalChoiceRequest,
} from "@/src/modules/finance/transactions/hooks/transfer/use-transfer-goal-choice-store"
import type { TransferFormValues } from "@/src/modules/finance/transactions/lib/transfer/transfer-form"
import {
  TRANSFER_GOAL_CHOICE_ACTION,
  TRANSFER_GOAL_CONTRIBUTION_ACTION,
  TRANSFER_GOAL_MULTIPLE_PROMPT,
  transferGoalContributionBody,
  transferGoalSinglePrompt,
  transferGoalSuggestion,
} from "@/src/modules/finance/transactions/lib/transfer/transfer-goal-suggestion"
import { appToast } from "@/src/shared/lib/feedback/app-toast"

const TRANSFER_CREATED_TEXT = "Transferencia creada"

type TransferPayment = { amount: string; transactionDate: string }

type TransferSubmitInput = {
  isEdit: boolean
  transfer: FinanceTransaction | null
  isRateTouched: boolean
  timeZone: string
  handleSubmit: UseFormHandleSubmit<TransferFormValues>
  onDone: () => void
  display: FinanceMoneyDisplay
}

function useSingleGoalAllocationToast() {
  const addAllocation = useCreateSavingsGoalContribution()

  return function showSingleGoalAllocation({
    goalId,
    goalName,
    transferGroupId,
    payment,
  }: {
    goalId: string
    goalName?: string
    transferGroupId: string
    payment: TransferPayment
  }) {
    appToast.success({
      text1: TRANSFER_CREATED_TEXT,
      text2: transferGoalSinglePrompt(goalName),
      duration: 8000,
      action: {
        label: TRANSFER_GOAL_CONTRIBUTION_ACTION,
        onClick: () => {
          const allocation = transferGoalContributionBody({
            transferGroupId,
            payment,
          })
          if (!allocation.ok) {
            appToast.error({ text1: allocation.error })
            return
          }
          addAllocation.mutate(
            { goalId, body: allocation.body },
            {
              onError: (error) =>
                appToast.error({
                  text1: financeErrorMessage(error),
                }),
            }
          )
        },
      },
    })
  }
}

function showCreatedTransferToast({
  createdTransfer,
  payment,
  goals,
  display,
  showSingleGoalAllocation,
  requestTransferGoalChoice,
}: {
  createdTransfer: FinanceTransferResult
  payment: TransferPayment
  goals: readonly FinanceSavingsGoal[]
  display: FinanceMoneyDisplay
  showSingleGoalAllocation: ReturnType<typeof useSingleGoalAllocationToast>
  requestTransferGoalChoice: (request: TransferGoalChoiceRequest) => void
}) {
  const suggestion = transferGoalSuggestion(createdTransfer)
  if (suggestion.kind === "single") {
    const goal = goals.find((item) => item.id === suggestion.goalId)
    showSingleGoalAllocation({
      goalId: suggestion.goalId,
      goalName: goal?.name,
      transferGroupId: createdTransfer.transferGroupId,
      payment,
    })
    return
  }
  if (suggestion.kind === "multiple") {
    appToast.success({
      text1: TRANSFER_CREATED_TEXT,
      text2: TRANSFER_GOAL_MULTIPLE_PROMPT,
      duration: 8000,
      action: {
        label: TRANSFER_GOAL_CHOICE_ACTION,
        onClick: () => {
          requestTransferGoalChoice({
            goalIds: suggestion.goalIds,
            transferGroupId: createdTransfer.transferGroupId,
            payment,
            display,
          })
        },
      },
    })
    return
  }
  appToast.success({ text1: TRANSFER_CREATED_TEXT })
}

export function useTransferSubmit({
  isEdit,
  transfer,
  isRateTouched,
  timeZone,
  handleSubmit,
  onDone,
  display,
}: TransferSubmitInput) {
  const createMutation = useCreateTransfer()
  const updateMutation = useUpdateTransfer()
  const showSingleGoalAllocation = useSingleGoalAllocationToast()
  const goalsQuery = useSavingsGoals(!isEdit)
  const requestTransferGoalChoice = useTransferGoalChoiceStore(
    (state) => state.requestChoice
  )
  const activeMutation = isEdit ? updateMutation : createMutation

  const onSubmit = handleSubmit(async (values) => {
    const from = splitLedgerTarget(values.fromTarget)
    const to = splitLedgerTarget(values.toTarget)
    const payload = buildCreateTransferBody({
      amount: values.amount,
      currency: values.currency,
      transactionDate: wallClockToIso(values.transactionDate, timeZone),
      description: values.description,
      notes: values.notes,
      status: values.status,
      rail: values.rail || undefined,
      feeAmount: values.feeAmount,
      destinationPending: values.destinationPending,
      exchangeRate:
        isRateTouched || (isEdit && transfer?.transferEstimated === false)
          ? values.exchangeRate
          : undefined,
      receivedAmount: values.receivedAmount,
      fromAccountId: from.accountId,
      toAccountId: to.accountId,
      toCardId: to.cardId,
    })
    if (!payload.ok) {
      appToast.error({ text1: payload.error })
      return
    }
    try {
      if (transfer) {
        await updateMutation.mutateAsync({
          id: transfer.id,
          body: payload.body,
        })
        appToast.success({ text1: "Transferencia actualizada" })
      } else {
        const createdTransfer = await createMutation.mutateAsync(payload.body)
        showCreatedTransferToast({
          createdTransfer,
          payment: {
            amount: values.amount,
            transactionDate: values.transactionDate,
          },
          goals: goalsQuery.data ?? [],
          display,
          showSingleGoalAllocation,
          requestTransferGoalChoice,
        })
      }
      onDone()
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  })

  return { onSubmit, isSubmitting: activeMutation.isPending }
}
