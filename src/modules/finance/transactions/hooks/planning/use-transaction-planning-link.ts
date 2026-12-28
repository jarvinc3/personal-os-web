"use client"

import { useQueries } from "@tanstack/react-query"

import { apiGet } from "@/src/config/api-client"
import { useInstitutions } from "@/src/modules/finance/shared/hooks/accounts/use-institutions"
import { useLoans } from "@/src/modules/finance/shared/hooks/instruments/use-loans"
import { useReceivables } from "@/src/modules/finance/shared/hooks/planning/use-receivables"
import { useSavingsGoals } from "@/src/modules/finance/shared/hooks/planning/use-savings-goals"
import {
  loanScheduleQueryKey,
  receivablePaymentsQueryKey,
  savingsGoalContributionsQueryKey,
} from "@/src/modules/finance/shared/lib/ledger/queries/delete-query-keys"
import { asFinanceArray } from "@/src/modules/finance/shared/lib/planning/planning-lists"
import {
  buildFinanceQueryPath,
  FINANCE_LOOKUP_PAGE_LIMIT,
} from "@/src/modules/finance/shared/lib/query/finance-query-options"
import type { FinancePaginated } from "@/src/modules/finance/shared/types/api.types"
import type {
  FinanceInstitution,
  FinanceLoan,
  FinanceLoanInstallment,
  FinanceReceivable,
  FinanceReceivablePayment,
  FinanceSavingsGoal,
  FinanceSavingsGoalContribution,
  FinanceTransaction,
  FinanceTransactionPlanningLink,
} from "@/src/modules/finance/shared/types/entities.types"
import {
  firstParentWithChild,
  planningChildMatchesLink,
  uniquePlanningGoalMatch,
  uniquePlanningLoanMatch,
  uniquePlanningReceivableMatch,
} from "@/src/modules/finance/transactions/lib/transaction/planning/planning-link-lookup"
import { API_ENDPOINTS } from "@/src/shared/constants/api-endpoints"

export type TransactionLinkedPlanning = {
  pending: boolean
  goal: FinanceSavingsGoal | null
  receivable: FinanceReceivable | null
  loan: FinanceLoan | null
  institution: Pick<FinanceInstitution, "name" | "logoUrl" | "color"> | null
}

async function lookupPageItems<T>(path: string): Promise<T[]> {
  const page = await apiGet<FinancePaginated<T>>(path)
  return Array.isArray(page.items) ? page.items : []
}

function usePlanningParentLists(
  enabled: boolean,
  kind: FinanceTransactionPlanningLink["kind"] | null
) {
  const goalsQuery = useSavingsGoals(enabled && kind === "SAVINGS_CONTRIBUTION")
  const receivablesQuery = useReceivables(
    enabled && kind === "RECEIVABLE_PAYMENT"
  )
  const loansQuery = useLoans(enabled && kind === "LOAN_INSTALLMENT")
  const institutionsQuery = useInstitutions(
    enabled && kind === "LOAN_INSTALLMENT"
  )
  return { goalsQuery, receivablesQuery, loansQuery, institutionsQuery }
}

function namedPlanningParents(
  link: FinanceTransactionPlanningLink | null,
  lists: ReturnType<typeof usePlanningParentLists>
) {
  return {
    goal:
      link?.kind === "SAVINGS_CONTRIBUTION"
        ? uniquePlanningGoalMatch(lists.goalsQuery.data ?? [], link)
        : null,
    receivable:
      link?.kind === "RECEIVABLE_PAYMENT"
        ? uniquePlanningReceivableMatch(lists.receivablesQuery.data ?? [], link)
        : null,
    loan:
      link?.kind === "LOAN_INSTALLMENT"
        ? uniquePlanningLoanMatch(lists.loansQuery.data ?? [], link)
        : null,
  }
}

function planningScanFlags(
  link: FinanceTransactionPlanningLink | null,
  lists: ReturnType<typeof usePlanningParentLists>,
  named: ReturnType<typeof namedPlanningParents>
) {
  return {
    goals:
      link?.kind === "SAVINGS_CONTRIBUTION" &&
      lists.goalsQuery.isSuccess &&
      named.goal === null,
    receivables:
      link?.kind === "RECEIVABLE_PAYMENT" &&
      lists.receivablesQuery.isSuccess &&
      named.receivable === null,
    loans:
      link?.kind === "LOAN_INSTALLMENT" &&
      lists.loansQuery.isSuccess &&
      named.loan === null,
  }
}

function usePlanningChildScans(input: {
  enabled: boolean
  scan: ReturnType<typeof planningScanFlags>
  goals: readonly FinanceSavingsGoal[]
  receivables: readonly FinanceReceivable[]
  loans: readonly FinanceLoan[]
}) {
  const goalContributionQueries = useQueries({
    queries: input.goals.map((goal) => ({
      queryKey: [...savingsGoalContributionsQueryKey(goal.id), "planning-link"],
      queryFn: () =>
        lookupPageItems<FinanceSavingsGoalContribution>(
          buildFinanceQueryPath({
            endpoint: API_ENDPOINTS.FINANCE.SAVINGS_GOAL_CONTRIBUTIONS(goal.id),
            params: { limit: FINANCE_LOOKUP_PAGE_LIMIT },
          })
        ),
      enabled: input.enabled && input.scan.goals,
    })),
  })
  const receivablePaymentQueries = useQueries({
    queries: input.receivables.map((receivable) => ({
      queryKey: [...receivablePaymentsQueryKey(receivable.id), "planning-link"],
      queryFn: () =>
        lookupPageItems<FinanceReceivablePayment>(
          buildFinanceQueryPath({
            endpoint: API_ENDPOINTS.FINANCE.RECEIVABLE_PAYMENTS(receivable.id),
            params: { limit: FINANCE_LOOKUP_PAGE_LIMIT },
          })
        ),
      enabled: input.enabled && input.scan.receivables,
    })),
  })
  const loanScheduleQueries = useQueries({
    queries: input.loans.map((loan) => ({
      queryKey: [...loanScheduleQueryKey(loan.id), "planning-link"],
      queryFn: async () =>
        asFinanceArray<FinanceLoanInstallment>(
          await apiGet(API_ENDPOINTS.FINANCE.LOAN_SCHEDULE(loan.id))
        ),
      enabled: input.enabled && input.scan.loans,
    })),
  })
  return {
    goalContributionQueries,
    receivablePaymentQueries,
    loanScheduleQueries,
  }
}

function scannedPlanningParent<
  TParent extends { id: string },
  TChild extends { id: string; transactionId?: string | null },
>(input: {
  scan: boolean
  parents: readonly TParent[]
  children: readonly (readonly TChild[] | undefined)[]
  link: FinanceTransactionPlanningLink
  transactionId: string
}): TParent | null {
  if (!input.scan) {
    return null
  }
  return firstParentWithChild(input.parents, input.children, (child) =>
    planningChildMatchesLink(child, input.link, input.transactionId)
  )
}

function planningLoanInstitution(
  loan: FinanceLoan | null,
  institutions: readonly FinanceInstitution[]
): TransactionLinkedPlanning["institution"] {
  if (loan?.institutionId == null) {
    return null
  }
  const institution =
    institutions.find((item) => item.id === loan.institutionId) ?? null
  if (!institution) {
    return null
  }
  return {
    name: institution.name,
    logoUrl: institution.logoUrl,
    color: institution.color,
  }
}

function planningLinkPending(input: {
  link: FinanceTransactionPlanningLink
  lists: ReturnType<typeof usePlanningParentLists>
  scan: ReturnType<typeof planningScanFlags>
  scans: ReturnType<typeof usePlanningChildScans>
}): boolean {
  const listPending =
    (input.link.kind === "SAVINGS_CONTRIBUTION" &&
      input.lists.goalsQuery.isPending) ||
    (input.link.kind === "RECEIVABLE_PAYMENT" &&
      input.lists.receivablesQuery.isPending) ||
    (input.link.kind === "LOAN_INSTALLMENT" &&
      (input.lists.loansQuery.isPending ||
        input.lists.institutionsQuery.isPending))
  const scanPending =
    (input.scan.goals &&
      input.scans.goalContributionQueries.some((query) => query.isPending)) ||
    (input.scan.receivables &&
      input.scans.receivablePaymentQueries.some((query) => query.isPending)) ||
    (input.scan.loans &&
      input.scans.loanScheduleQueries.some((query) => query.isPending))
  return listPending || scanPending
}

export function useTransactionPlanningLink(
  enabled: boolean,
  transaction: FinanceTransaction | undefined
): TransactionLinkedPlanning | null {
  const link = transaction?.planningLink ?? null
  const lists = usePlanningParentLists(enabled, link?.kind ?? null)
  const named = namedPlanningParents(link, lists)
  const scan = planningScanFlags(link, lists, named)
  const scans = usePlanningChildScans({
    enabled,
    scan,
    goals: lists.goalsQuery.data ?? [],
    receivables: lists.receivablesQuery.data ?? [],
    loans: lists.loansQuery.data ?? [],
  })

  if (!transaction || !link) {
    return null
  }

  const goal =
    named.goal ??
    scannedPlanningParent({
      scan: scan.goals,
      parents: lists.goalsQuery.data ?? [],
      children: scans.goalContributionQueries.map((query) => query.data),
      link,
      transactionId: transaction.id,
    })
  const receivable =
    named.receivable ??
    scannedPlanningParent({
      scan: scan.receivables,
      parents: lists.receivablesQuery.data ?? [],
      children: scans.receivablePaymentQueries.map((query) => query.data),
      link,
      transactionId: transaction.id,
    })
  const loan =
    named.loan ??
    scannedPlanningParent({
      scan: scan.loans,
      parents: lists.loansQuery.data ?? [],
      children: scans.loanScheduleQueries.map((query) => query.data),
      link,
      transactionId: transaction.id,
    })

  return {
    pending: planningLinkPending({ link, lists, scan, scans }),
    goal,
    receivable,
    loan,
    institution: planningLoanInstitution(
      loan,
      lists.institutionsQuery.data ?? []
    ),
  }
}
