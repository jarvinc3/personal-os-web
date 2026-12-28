import type { QueryKey } from "@tanstack/react-query"

import type { DeletedEntityListQuery } from "@/src/shared/lib/after-entity-deleted"
import {
  FINANCE_ACCOUNTS_QUERY_KEY,
  FINANCE_ANALYTICS_QUERY_KEY,
  FINANCE_BALANCE_SHEET_QUERY_KEY,
  FINANCE_BUDGETS_QUERY_KEY,
  FINANCE_CARD_STATEMENTS_QUERY_KEY,
  FINANCE_CARDS_QUERY_KEY,
  FINANCE_INSTITUTIONS_QUERY_KEY,
  FINANCE_INSTRUMENT_HISTORY_QUERY_KEY,
  FINANCE_LOANS_QUERY_KEY,
  FINANCE_RECEIVABLE_PAYMENTS_QUERY_KEY,
  FINANCE_RECEIVABLES_QUERY_KEY,
  FINANCE_SAVINGS_GOAL_CONTRIBUTIONS_QUERY_KEY,
  FINANCE_SAVINGS_GOALS_QUERY_KEY,
  FINANCE_STATEMENT_IMPORTS_QUERY_KEY,
  FINANCE_TRANSACTIONS_QUERY_KEY,
} from "@/src/modules/finance/shared/types/api.types"

/** Listados de movimientos; el detalle vive en su propia key. */
export const FINANCE_TRANSACTION_LIST_QUERY_KEYS: readonly DeletedEntityListQuery[] =
  [
    { queryKey: [...FINANCE_TRANSACTIONS_QUERY_KEY, "list"] },
    { queryKey: [...FINANCE_TRANSACTIONS_QUERY_KEY, "timeline"] },
    { queryKey: [...FINANCE_TRANSACTIONS_QUERY_KEY, "all"] },
  ]

/** Listados y agregados que cambian al borrar una cuenta o una tarjeta. */
export const FINANCE_POSITION_LIST_QUERY_KEYS: readonly DeletedEntityListQuery[] =
  [
    { queryKey: FINANCE_BALANCE_SHEET_QUERY_KEY },
    { queryKey: FINANCE_ANALYTICS_QUERY_KEY },
    { queryKey: FINANCE_ACCOUNTS_QUERY_KEY },
    { queryKey: FINANCE_CARDS_QUERY_KEY },
    { queryKey: FINANCE_SAVINGS_GOALS_QUERY_KEY },
    ...FINANCE_TRANSACTION_LIST_QUERY_KEYS,
  ]

export const BUDGET_LIST_QUERY_KEYS: readonly DeletedEntityListQuery[] = [
  { queryKey: [...FINANCE_BUDGETS_QUERY_KEY, "infinite"] },
  { queryKey: FINANCE_ANALYTICS_QUERY_KEY },
]

export function budgetDetailQueryKey(budgetId: string | null): QueryKey {
  return [...FINANCE_BUDGETS_QUERY_KEY, "detail", budgetId]
}

export function budgetTransactionsQueryKey(budgetId: string | null): QueryKey {
  return [...FINANCE_BUDGETS_QUERY_KEY, "transactions", budgetId ?? ""]
}

export function transactionDetailQueryKey(
  transactionId: string | null
): QueryKey {
  return [...FINANCE_TRANSACTIONS_QUERY_KEY, "detail", transactionId]
}

export function loanInstallmentsQueryKey(loanId: string | null): QueryKey {
  return [...FINANCE_LOANS_QUERY_KEY, "installments", loanId ?? ""]
}

export function loanScheduleQueryKey(loanId: string | null): QueryKey {
  return [...FINANCE_LOANS_QUERY_KEY, "schedule", loanId ?? ""]
}

export const LOAN_LIST_QUERY_KEYS: readonly DeletedEntityListQuery[] = [
  { queryKey: FINANCE_LOANS_QUERY_KEY, exact: true },
  { queryKey: FINANCE_ACCOUNTS_QUERY_KEY },
  { queryKey: FINANCE_BALANCE_SHEET_QUERY_KEY },
]

export function statementImportQueryKey(importId: string | null): QueryKey {
  return [...FINANCE_STATEMENT_IMPORTS_QUERY_KEY, importId]
}

export const STATEMENT_IMPORT_LIST_QUERY_KEYS: readonly DeletedEntityListQuery[] =
  [{ queryKey: FINANCE_STATEMENT_IMPORTS_QUERY_KEY, exact: true }]

export function instrumentHistoryQueryKey(target: {
  kind: "account" | "card"
  id: string
}): QueryKey {
  return [...FINANCE_INSTRUMENT_HISTORY_QUERY_KEY, target.kind, target.id]
}

export function cardStatementsQueryKey(cardId: string | null): QueryKey {
  return [...FINANCE_CARD_STATEMENTS_QUERY_KEY, cardId ?? ""]
}

export const INSTITUTION_LIST_QUERY_KEYS: readonly DeletedEntityListQuery[] = [
  { queryKey: FINANCE_INSTITUTIONS_QUERY_KEY },
  { queryKey: FINANCE_LOANS_QUERY_KEY, exact: true },
  ...FINANCE_POSITION_LIST_QUERY_KEYS,
]

export function receivablePaymentsQueryKey(
  receivableId: string | null
): QueryKey {
  return [...FINANCE_RECEIVABLE_PAYMENTS_QUERY_KEY, receivableId ?? ""]
}

export const RECEIVABLE_LIST_QUERY_KEYS: readonly DeletedEntityListQuery[] = [
  { queryKey: FINANCE_RECEIVABLES_QUERY_KEY },
]

export function savingsGoalContributionsQueryKey(
  goalId: string | null
): QueryKey {
  return [...FINANCE_SAVINGS_GOAL_CONTRIBUTIONS_QUERY_KEY, goalId ?? ""]
}

export const SAVINGS_GOAL_LIST_QUERY_KEYS: readonly DeletedEntityListQuery[] = [
  { queryKey: FINANCE_SAVINGS_GOALS_QUERY_KEY },
]
