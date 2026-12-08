"use client"

import type { CardFormValues } from "@/src/modules/finance/cards/lib/card-form"
import {
  useCreateCard,
  useUpdateCard,
  useUpdateCardBalance,
} from "@/src/modules/finance/shared/hooks/instruments/use-cards"
import {
  buildCardBalanceBodies,
  buildCreateCardBody,
  cardBalanceSaveMessage,
} from "@/src/modules/finance/shared/lib/catalog/catalog-payloads"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import type { FinanceCard } from "@/src/modules/finance/shared/types/entities.types"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { cardCreateBalanceRows } from "@/src/modules/finance/cards/lib/card-form"

type CardFormSubmitInput = {
  card: FinanceCard | null
  onCreated: ((card: FinanceCard) => void) | undefined
  onDone: () => void
}

type CardFormSubmit = {
  isPending: boolean
  submit: (values: CardFormValues) => Promise<void>
}

export function useCardFormSubmit({
  card,
  onCreated,
  onDone,
}: CardFormSubmitInput): CardFormSubmit {
  const createMutation = useCreateCard()
  const updateMutation = useUpdateCard()
  const balanceMutation = useUpdateCardBalance()
  const isPending =
    createMutation.isPending ||
    updateMutation.isPending ||
    balanceMutation.isPending

  async function submit(values: CardFormValues): Promise<void> {
    const payload = buildCreateCardBody(values, { isUpdate: Boolean(card) })
    if (!payload.ok) {
      appToast.error({ text1: payload.error })
      return
    }
    const balancesPayload =
      card || values.type === "DEBIT"
        ? { ok: true as const, body: [] }
        : buildCardBalanceBodies(cardCreateBalanceRows(values), {
            requireCreditLimit: values.type === "CREDIT",
          })
    if (!balancesPayload.ok) {
      appToast.error({ text1: balancesPayload.error })
      return
    }
    try {
      if (card) {
        await updateMutation.mutateAsync({ id: card.id, body: payload.body })
        appToast.success({ text1: "Tarjeta actualizada" })
        onDone()
        return
      }
      const created = await createMutation.mutateAsync(payload.body)
      const failedCurrencies: string[] = []
      for (const body of balancesPayload.body) {
        try {
          await balanceMutation.mutateAsync({ id: created.id, body })
        } catch (error) {
          failedCurrencies.push(
            `${body.currency}: ${financeErrorMessage(error)}`
          )
        }
      }
      const message = cardBalanceSaveMessage({
        created: true,
        total: balancesPayload.body.length,
        failedCurrencies,
      })
      appToast[message.kind]({ text1: message.text1, text2: message.text2 })
      if (onCreated) {
        onCreated(created)
        return
      }
      onDone()
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  return { isPending, submit }
}
