"use client"

import { useSearchParams } from "next/navigation"
import { useMemo } from "react"

import { FinanceGate } from "@/src/modules/finance/layout/finance-gate"
import { TransactionFormBody } from "@/src/modules/finance/transactions/components/transaction-form/transaction-form-body"
import {
  parseTransactionPrefill,
  readTransactionPrefillQuery,
} from "@/src/modules/finance/transactions/lib/transaction/transaction-prefill"
import {
  internalReturnPath,
  parseTransactionFormType,
} from "@/src/shared/constants/app-routes"

export function TransactionCreateScreen() {
  return (
    <FinanceGate>
      <TransactionCreateScreenBody />
    </FinanceGate>
  )
}

function TransactionCreateScreenBody() {
  const searchParams = useSearchParams()
  const initialType = parseTransactionFormType(searchParams.get("type"))
  const initialDestination = searchParams.get("destination")?.trim() || null
  const returnTo = internalReturnPath(searchParams.get("returnTo"))
  const prefillQuery = useMemo(
    () =>
      readTransactionPrefillQuery(new URLSearchParams(searchParams.toString())),
    [searchParams]
  )
  const initialPrefill = useMemo(
    () => parseTransactionPrefill(new URLSearchParams(prefillQuery)),
    [prefillQuery]
  )

  return (
    <TransactionFormBody
      mode="create"
      initialType={initialType}
      initialDestination={initialDestination}
      initialPrefill={initialPrefill}
      returnTo={returnTo}
    />
  )
}
