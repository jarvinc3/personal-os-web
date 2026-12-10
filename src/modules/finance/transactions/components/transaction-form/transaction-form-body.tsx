"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useCallback, useEffect, useState } from "react"

import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/query/use-finance-enabled"
import { useTransaction } from "@/src/modules/finance/shared/hooks/transactions/use-transactions"
import type { FinanceLedgerEntryType } from "@/src/modules/finance/shared/types/entities.types"
import { TransactionForm } from "@/src/modules/finance/transactions/components/transaction-form/transaction-form"
import {
  EMPTY_TRANSACTION_PREFILL,
  type TransactionPrefill,
} from "@/src/modules/finance/transactions/lib/transaction/transaction-prefill"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { useBackTo } from "@/src/shared/hooks/use-back-to"
import { usePageHeader } from "@/src/shared/hooks/use-page-header"

type TransactionFormBodyProps = {
  mode: "create" | "edit"
  transactionId?: string
  initialType: FinanceLedgerEntryType
  initialDestination?: string | null
  initialPrefill?: TransactionPrefill
  returnTo?: string | null
}

export function TransactionFormBody({
  mode,
  transactionId,
  initialType,
  initialDestination = null,
  initialPrefill = EMPTY_TRANSACTION_PREFILL,
  returnTo = null,
}: TransactionFormBodyProps) {
  const router = useRouter()
  const { isEnabled, config, formatLocale } = useFinanceEnabled()
  const [typeOverride, setTypeOverride] = useState<{
    base: FinanceLedgerEntryType
    next: FinanceLedgerEntryType
  } | null>(null)
  const liveType =
    typeOverride?.base === initialType ? typeOverride.next : initialType
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const handleTypeChange = useCallback(
    (next: FinanceLedgerEntryType) => {
      setTypeOverride({ base: initialType, next })
      if (mode !== "create") {
        return
      }
      const params = new URLSearchParams(searchParams.toString())
      params.set("type", next)
      router.replace(`${pathname}?${params.toString()}`, { scroll: false })
    },
    [initialType, mode, pathname, router, searchParams]
  )
  const editingQuery = useTransaction(
    isEnabled && mode === "edit",
    transactionId ?? null
  )

  useEffect(() => {
    if (mode !== "edit") {
      return
    }
    if (!transactionId || editingQuery.isError) {
      router.replace(APP_ROUTES.app.financeTransactions)
    }
  }, [mode, transactionId, editingQuery.isError, router])

  const title =
    mode === "edit"
      ? "Editar movimiento"
      : liveType === "CREDIT"
        ? "Nuevo ingreso"
        : "Nuevo gasto"

  const handleBack = useBackTo(APP_ROUTES.app.financeTransactions)

  const handleCreated = useCallback(() => {
    router.push(returnTo ?? APP_ROUTES.app.financeTransactions)
  }, [router, returnTo])

  usePageHeader(
    {
      variant: "secondary",
      title,
      onBack: handleBack,
    },
    [title, handleBack]
  )

  if (mode === "edit" && !editingQuery.data) {
    if (editingQuery.isError || !transactionId) {
      return null
    }
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    )
  }

  return (
    <TransactionForm
      mode={mode}
      initialType={initialType}
      initialDestination={initialDestination}
      initialPrefill={initialPrefill}
      transaction={editingQuery.data ?? null}
      defaultCurrency={config.baseCurrency}
      defaultAccountId={config.defaultAccountId}
      enabled={isEnabled}
      display={{
        currency: config.baseCurrency,
        showCents: config.display.showCents,
        compactNumbers: config.display.compactNumbers,
        locale: formatLocale,
      }}
      onTypeChange={handleTypeChange}
      onDone={mode === "edit" ? handleBack : handleCreated}
    />
  )
}
