"use client"

import { useState } from "react"

import {
  receivableTargets,
  type ReceivableTarget,
} from "@/src/modules/finance/receivables/lib/receivable-targets"
import { parseFinanceMoney } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceReceivable } from "@/src/modules/finance/shared/types/entities.types"

export type ReceivableExcessHandling =
  "EXTRA_INCOME" | "CREDIT_BALANCE" | "APPLY_TO_RECEIVABLE"

type ReceivablePaymentExcessInput = {
  amount: string
  outstanding: number | undefined
  receivableId: string | null
  currency: string | undefined
  receivables: FinanceReceivable[]
}

export type ReceivablePaymentExcess = {
  isExceeding: boolean
  amount: number
  handling: ReceivableExcessHandling | null
  targetReceivableId: string | null
  targetOptions: ReceivableTarget[]
  needsTarget: boolean
  applyToAnother: boolean
  choose: (handling: ReceivableExcessHandling) => void
  chooseTarget: (receivableId: string) => void
  clear: () => void
}

export function useReceivablePaymentExcess({
  amount,
  outstanding,
  receivableId,
  currency,
  receivables,
}: ReceivablePaymentExcessInput): ReceivablePaymentExcess {
  const [handling, setHandling] = useState<ReceivableExcessHandling | null>(
    null
  )
  const [targetReceivableId, setTargetReceivableId] = useState<string | null>(
    null
  )
  const parsedAmount = parseFinanceMoney(amount)
  const isExceeding =
    outstanding !== undefined &&
    parsedAmount !== null &&
    parsedAmount > outstanding
  const targetOptions = receivableTargets({
    receivables,
    excludeId: receivableId,
    currency,
  })

  return {
    isExceeding,
    amount:
      parsedAmount !== null && outstanding !== undefined
        ? parsedAmount - outstanding
        : 0,
    handling,
    targetReceivableId,
    targetOptions,
    needsTarget:
      handling === "APPLY_TO_RECEIVABLE" && targetReceivableId === null,
    applyToAnother: handling === "APPLY_TO_RECEIVABLE",
    choose: (next) => {
      setHandling(next)
      setTargetReceivableId(null)
    },
    chooseTarget: setTargetReceivableId,
    clear: () => {
      setHandling(null)
      setTargetReceivableId(null)
    },
  }
}
