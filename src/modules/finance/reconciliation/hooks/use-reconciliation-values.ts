"use client"

import { useMemo, useState } from "react"

import type { ReconciliationSheetTarget } from "@/src/modules/finance/reconciliation/lib/reconciliation-target"
import { useReconciliationPreview } from "@/src/modules/finance/shared/hooks/transactions/use-reconciliations"
import { todayDateInput } from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import { parseFinanceMoney } from "@/src/modules/finance/shared/lib/money/money"
import { reconciliationDifference } from "@/src/modules/finance/shared/lib/reconciliation/reconciliation"

type ReconciliationValuesInput = {
  open: boolean
  target: ReconciliationSheetTarget
}

function targetKeyFor({ open, target }: ReconciliationValuesInput): string {
  return `${open}:${target.kind}:${target.id}:${target.currency}`
}

export function useReconciliationValues({
  open,
  target,
}: ReconciliationValuesInput) {
  const targetKey = targetKeyFor({ open, target })
  const [realBalance, setRealBalance] = useState(target.balance)
  const [asOfDate, setAsOfDate] = useState(todayDateInput())
  const [previousTargetKey, setPreviousTargetKey] = useState(targetKey)

  // Resets the sheet while rendering when it opens, the product or its currency changes.
  if (targetKey !== previousTargetKey) {
    setPreviousTargetKey(targetKey)
    setRealBalance(target.balance)
    setAsOfDate(todayDateInput())
  }

  const previewBody = useMemo(() => {
    const parsed = parseFinanceMoney(realBalance)
    if (parsed === null || !asOfDate) {
      return null
    }
    return {
      ...(target.kind === "account"
        ? { accountId: target.id }
        : { cardId: target.id }),
      ...(target.kind === "card" ? { currency: target.currency } : {}),
      asOfDate,
      realBalance: parsed,
    }
  }, [realBalance, asOfDate, target])
  const previewQuery = useReconciliationPreview(open, previewBody)
  const appBalance = previewQuery.data?.appBalance ?? target.balance
  const difference = reconciliationDifference(appBalance, realBalance)

  return {
    realBalance,
    setRealBalance,
    asOfDate,
    setAsOfDate,
    previewBody,
    previewQuery,
    appBalance,
    difference,
  }
}
