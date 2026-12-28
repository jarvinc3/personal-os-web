"use client"

import { useAccounts } from "@/src/modules/finance/shared/hooks/accounts/use-accounts"
import { useCards } from "@/src/modules/finance/shared/hooks/instruments/use-cards"
import { useCategories } from "@/src/modules/finance/shared/hooks/accounts/use-categories"
import { useMerchant } from "@/src/modules/finance/shared/hooks/accounts/use-merchants"
import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/query/use-finance-enabled"
import { useTransaction } from "@/src/modules/finance/shared/hooks/transactions/use-transactions"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import {
  useTransactionPlanningLink,
  type TransactionLinkedPlanning,
} from "@/src/modules/finance/transactions/hooks/planning/use-transaction-planning-link"

export type { TransactionLinkedPlanning }

export function useTransactionDetail(transactionId: string) {
  const { isEnabled, config, formatLocale } = useFinanceEnabled()
  const display: FinanceMoneyDisplay = {
    currency: config.baseCurrency,
    showCents: config.display.showCents,
    compactNumbers: config.display.compactNumbers,
    locale: formatLocale,
  }

  const detailQuery = useTransaction(isEnabled, transactionId)
  const transaction = detailQuery.data
  const accounts = useAccounts(isEnabled).data ?? []
  const cards = useCards(isEnabled).data ?? []
  const categories = useCategories(isEnabled).data ?? []
  const merchant = useMerchant(isEnabled, transaction?.merchantId ?? null).data
  const linkedPlanning = useTransactionPlanningLink(isEnabled, transaction)

  return {
    detailQuery,
    display,
    transaction,
    accounts,
    cards,
    categories,
    account: transaction?.accountId
      ? (accounts.find((item) => item.id === transaction.accountId) ?? null)
      : null,
    card: transaction?.cardId
      ? (cards.find((item) => item.id === transaction.cardId) ?? null)
      : null,
    merchant: merchant ?? null,
    linkedPlanning,
  }
}
