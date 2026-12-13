"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useMemo } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { useFinanceAmountEntry } from "@/src/modules/finance/shared/hooks/money/use-finance-amount-entry"
import { useRecordSubscriptionPayment } from "@/src/modules/finance/shared/hooks/planning/use-subscriptions"
import {
  useCreateTransaction,
  useDeleteTransaction,
} from "@/src/modules/finance/shared/hooks/transactions/use-transactions"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { buildCreateTransactionBody } from "@/src/modules/finance/shared/lib/ledger/ledger-payloads"
import {
  todayDateInput,
  wallClockToIso,
} from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import type { FinanceSubscription } from "@/src/modules/finance/shared/types/entities.types"
import { useUserTimeZone } from "@/src/modules/settings/hooks/use-user-time-zone"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { createSheetSubmit } from "@/src/shared/lib/interaction/sheet-form"

const paymentFormSchema = z.object({
  amount: z
    .string()
    .trim()
    .refine((value) => Number(value.replace(",", ".")) > 0, {
      message: "Monto mayor que cero",
    }),
  paidAt: z.string().min(1, "Fecha obligatoria"),
})

export type PaymentFormValues = z.infer<typeof paymentFormSchema>

type SubscriptionPaymentInput = {
  subscription: FinanceSubscription
  onOpenChange: (open: boolean) => void
}

export function useSubscriptionPaymentForm({
  subscription,
  onOpenChange,
}: SubscriptionPaymentInput) {
  const recordPayment = useRecordSubscriptionPayment(subscription.id)
  const createExpense = useCreateTransaction()
  const deleteExpense = useDeleteTransaction()
  const saving =
    recordPayment.isPending ||
    createExpense.isPending ||
    deleteExpense.isPending
  const paymentTarget = subscription.paymentMethod
    ? subscription.paymentMethod.type === "CARD"
      ? { cardId: subscription.paymentMethod.id }
      : { accountId: subscription.paymentMethod.id }
    : subscription.cardId
      ? { cardId: subscription.cardId }
      : subscription.accountId
        ? { accountId: subscription.accountId }
        : null
  const paymentTargetName =
    subscription.paymentMethod?.name ??
    subscription.cardName ??
    subscription.accountName
  const { amountEntry, setAmountEntry } = useFinanceAmountEntry()
  const timeZone = useUserTimeZone()
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentFormSchema),
    values: {
      amount: subscription.amount,
      paidAt: todayDateInput(),
    },
  })

  const submitForm = useMemo(
    () => createSheetSubmit(handleSubmit),
    [handleSubmit]
  )

  const onSubmit = submitForm(async (values) => {
    const amount = Number(values.amount.replace(",", "."))
    if (!paymentTarget) {
      appToast.error({
        text1:
          "Asigna una cuenta o tarjeta a la suscripción antes de registrar el pago.",
      })
      return
    }
    const expense = buildCreateTransactionBody({
      ...paymentTarget,
      type: "DEBIT",
      amount: String(amount),
      currency: subscription.currency,
      transactionDate: wallClockToIso(`${values.paidAt}T12:00`, timeZone),
      description: `Suscripción: ${subscription.name}`,
      categoryId: subscription.categoryId ?? undefined,
    })
    if (!expense.ok) {
      appToast.error({ text1: expense.error })
      return
    }

    try {
      const created = await createExpense.mutateAsync(expense.body)
      try {
        await recordPayment.mutateAsync({
          amount,
          paidAt: values.paidAt,
          transactionId: created.id,
        })
      } catch (error) {
        try {
          await deleteExpense.mutateAsync({ id: created.id })
        } catch (rollbackError) {
          void rollbackError
          appToast.error({
            text1:
              "El gasto quedó registrado, pero no se pudo vincular a la suscripción.",
          })
        }
        throw error
      }
      appToast.success({ text1: "Pago registrado y gasto creado" })
      onOpenChange(false)
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  })

  return {
    control,
    errors,
    saving,
    paymentTarget,
    paymentTargetName,
    amountEntry,
    setAmountEntry,
    onSubmit,
  }
}

export type SubscriptionPaymentForm = ReturnType<
  typeof useSubscriptionPaymentForm
>
