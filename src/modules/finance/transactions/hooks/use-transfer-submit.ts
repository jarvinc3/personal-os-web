"use client"

import type { UseFormHandleSubmit } from "react-hook-form"

import { useCreateSavingsGoalContribution } from "@/src/modules/finance/shared/hooks/planning/use-savings-goals"
import {
  useCreateTransfer,
  useUpdateTransfer,
} from "@/src/modules/finance/shared/hooks/transactions/use-transactions"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { wallClockToIso } from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import {
  buildCreateTransferBody,
  splitLedgerTarget,
} from "@/src/modules/finance/shared/lib/ledger/ledger-payloads"
import { buildSavingsGoalContributionBody } from "@/src/modules/finance/shared/lib/planning/planning-payloads"
import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import type { TransferFormValues } from "@/src/modules/finance/transactions/lib/transfer/transfer-form"
import { appToast } from "@/src/shared/lib/feedback/app-toast"

type TransferSubmitInput = {
  isEdit: boolean
  transfer: FinanceTransaction | null
  isRateTouched: boolean
  timeZone: string
  handleSubmit: UseFormHandleSubmit<TransferFormValues>
  onDone: () => void
}

export function useTransferSubmit({
  isEdit,
  transfer,
  isRateTouched,
  timeZone,
  handleSubmit,
  onDone,
}: TransferSubmitInput) {
  const createMutation = useCreateTransfer()
  const updateMutation = useUpdateTransfer()
  const addAllocation = useCreateSavingsGoalContribution()
  const activeMutation = isEdit ? updateMutation : createMutation

  function suggestGoalAllocation({
    goalId,
    transferGroupId,
    payment,
  }: {
    goalId: string
    transferGroupId: string
    payment: { amount: string; transactionDate: string }
  }) {
    appToast.success({
      text1: "Transferencia creada",
      text2: "¿Contar este movimiento como aporte a la meta?",
      duration: 8000,
      action: {
        label: "Contar como aporte",
        onClick: () => {
          const allocation = buildSavingsGoalContributionBody({
            amount: payment.amount,
            kind: "CONTRIBUTION",
            date: wallClockToIso(payment.transactionDate, timeZone),
            fromTransferGroupId: transferGroupId,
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
        if (createdTransfer.suggestGoalId) {
          suggestGoalAllocation({
            goalId: createdTransfer.suggestGoalId,
            transferGroupId: createdTransfer.transferGroupId,
            payment: {
              amount: values.amount,
              transactionDate: values.transactionDate,
            },
          })
        } else {
          appToast.success({ text1: "Transferencia creada" })
        }
      }
      onDone()
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  })

  return { onSubmit, isSubmitting: activeMutation.isPending }
}
