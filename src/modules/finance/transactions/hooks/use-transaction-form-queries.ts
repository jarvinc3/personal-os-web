"use client"

import { useMemo } from "react"

import { useAccounts } from "@/src/modules/finance/shared/hooks/accounts/use-accounts"
import { useCategories } from "@/src/modules/finance/shared/hooks/accounts/use-categories"
import { useInstitutions } from "@/src/modules/finance/shared/hooks/accounts/use-institutions"
import { useCards } from "@/src/modules/finance/shared/hooks/instruments/use-cards"
import { useBudgetStatus } from "@/src/modules/finance/shared/hooks/query/use-analytics"
import { buildDestinationPickerGroups } from "@/src/modules/finance/shared/lib/accounts/destination-picker"
import type {
  FinanceAccount,
  FinanceCard,
  FinanceCategory,
  FinanceInstitution,
} from "@/src/modules/finance/shared/types/entities.types"

export function useTransactionFormQueries({ enabled }: { enabled: boolean }) {
  const accountsQuery = useAccounts(enabled)
  const cardsQuery = useCards(enabled)
  const categoriesQuery = useCategories(enabled)
  const budgetStatusQuery = useBudgetStatus(enabled)
  const institutionsQuery = useInstitutions(enabled)
  const accounts = useMemo<FinanceAccount[]>(
    () => accountsQuery.data ?? [],
    [accountsQuery.data]
  )
  const cards = useMemo<FinanceCard[]>(
    () => cardsQuery.data ?? [],
    [cardsQuery.data]
  )
  const categories = useMemo<FinanceCategory[]>(
    () => categoriesQuery.data ?? [],
    [categoriesQuery.data]
  )
  const institutions = useMemo<FinanceInstitution[]>(
    () => institutionsQuery.data ?? [],
    [institutionsQuery.data]
  )
  const groups = useMemo(
    () => buildDestinationPickerGroups({ institutions, accounts, cards }),
    [institutions, accounts, cards]
  )

  return {
    accountsQuery,
    cardsQuery,
    institutionsQuery,
    accounts,
    cards,
    categories,
    institutions,
    groups,
    hasTargets: accounts.length > 0 || cards.length > 0,
    targetsReady: accountsQuery.isSuccess && cardsQuery.isSuccess,
    targetsLoaded:
      accountsQuery.isSuccess &&
      cardsQuery.isSuccess &&
      institutionsQuery.isSuccess,
    budgetStatusQuery,
  }
}
