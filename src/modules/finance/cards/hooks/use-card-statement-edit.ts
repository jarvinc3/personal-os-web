"use client"

import { useCallback, useEffect, useState } from "react"

import {
  useUpdateCardStatement,
  type UpdateCardStatementBody,
} from "@/src/modules/finance/shared/hooks/instruments/use-card-statements"
import { parseFinanceMoney } from "@/src/modules/finance/shared/lib/money/money"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import type { FinanceCardStatementDetail } from "@/src/modules/finance/shared/types/entities.types"
import { appToast } from "@/src/shared/lib/feedback/app-toast"

type CardStatementEditInput = {
  open: boolean
  cardId: string
  statementId: string | null
  detail: FinanceCardStatementDetail | undefined
  defaultEditing: boolean
}

export type CardStatementEdit = {
  editing: boolean
  isSaving: boolean
  values: {
    minimumPayment: string
    closingBalance: string
    dueDate: string
    onMinimumPaymentChange: (amount: string) => void
    onClosingBalanceChange: (amount: string) => void
    onDueDateChange: (date: string) => void
  }
  start: () => void
  cancel: () => void
  save: () => void
}

export function useCardStatementEdit({
  open,
  cardId,
  statementId,
  detail,
  defaultEditing,
}: CardStatementEditInput): CardStatementEdit {
  const updateMutation = useUpdateCardStatement()
  const [editing, setEditing] = useState(false)
  const [minimumPayment, setMinimumPayment] = useState("")
  const [closingBalance, setClosingBalance] = useState("")
  const [dueDate, setDueDate] = useState("")

  const start = useCallback(() => {
    if (!detail) {
      return
    }
    setMinimumPayment(detail.statement.minimumPayment)
    setClosingBalance(detail.statement.closingBalance)
    setDueDate(
      detail.statement.dueDate ? detail.statement.dueDate.slice(0, 10) : ""
    )
    setEditing(true)
  }, [detail])

  useEffect(() => {
    if (!open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setEditing(false)
      return
    }
    if (!defaultEditing || editing || !detail) {
      return
    }
    start()
  }, [open, defaultEditing, editing, detail, start])

  function save(): void {
    if (!statementId) {
      return
    }
    const body: UpdateCardStatementBody = {}
    const minimum = parseFinanceMoney(minimumPayment)
    if (minimum !== null) {
      body.minimumPayment = minimum
    }
    const closing = parseFinanceMoney(closingBalance)
    if (closing !== null) {
      body.closingBalance = closing
    }
    if (dueDate) {
      body.dueDate = dueDate
    }
    updateMutation.mutate(
      { cardId, statementId, body },
      {
        onSuccess: () => {
          appToast.success({ text1: "Corte actualizado" })
          setEditing(false)
        },
        onError: (error) =>
          appToast.error({ text1: financeErrorMessage(error) }),
      }
    )
  }

  return {
    editing,
    isSaving: updateMutation.isPending,
    values: {
      minimumPayment,
      closingBalance,
      dueDate,
      onMinimumPaymentChange: setMinimumPayment,
      onClosingBalanceChange: setClosingBalance,
      onDueDateChange: setDueDate,
    },
    start,
    cancel: () => setEditing(false),
    save,
  }
}
