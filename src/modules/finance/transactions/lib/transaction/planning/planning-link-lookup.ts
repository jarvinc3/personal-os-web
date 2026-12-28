import type {
  FinanceLoan,
  FinanceReceivable,
  FinanceSavingsGoal,
  FinanceTransactionPlanningLink,
} from "@/src/modules/finance/shared/types/entities.types"

/** Nombre de la meta, el deudor o el prestamista que el back pone en la etiqueta. */
export function planningLinkParentName(
  link: FinanceTransactionPlanningLink
): string {
  switch (link.kind) {
    case "SAVINGS_CONTRIBUTION":
      return link.label.replace(/^Meta:\s*/u, "").trim()
    case "RECEIVABLE_PAYMENT":
      return link.label.replace(/^Cobro:\s*/u, "").trim()
    case "LOAN_INSTALLMENT":
      return link.label.replace(/^Cuota \d+:\s*/u, "").trim()
    default: {
      const unhandled: never = link.kind
      throw new Error(
        `Vínculo de planificación no manejado: ${String(unhandled)}`
      )
    }
  }
}

export function uniquePlanningNameMatch<T>(
  items: readonly T[],
  nameOf: (item: T) => string,
  expected: string
): T | null {
  if (!expected) {
    return null
  }
  const matches = items.filter((item) => nameOf(item) === expected)
  return matches.length === 1 ? (matches[0] ?? null) : null
}

export function uniquePlanningGoalMatch(
  goals: readonly FinanceSavingsGoal[],
  link: FinanceTransactionPlanningLink
): FinanceSavingsGoal | null {
  return uniquePlanningNameMatch(
    goals,
    (goal) => goal.name,
    planningLinkParentName(link)
  )
}

export function uniquePlanningReceivableMatch(
  receivables: readonly FinanceReceivable[],
  link: FinanceTransactionPlanningLink
): FinanceReceivable | null {
  return uniquePlanningNameMatch(
    receivables,
    (receivable) => receivable.debtorName,
    planningLinkParentName(link)
  )
}

export function uniquePlanningLoanMatch(
  loans: readonly FinanceLoan[],
  link: FinanceTransactionPlanningLink
): FinanceLoan | null {
  const expected = planningLinkParentName(link)
  return (
    uniquePlanningNameMatch(loans, (loan) => loan.lenderName, expected) ??
    uniquePlanningNameMatch(loans, (loan) => loan.name?.trim() ?? "", expected)
  )
}

export function planningChildMatchesLink(
  child: { id: string; transactionId?: string | null },
  link: FinanceTransactionPlanningLink,
  transactionId: string
): boolean {
  return child.id === link.targetId || child.transactionId === transactionId
}

export function firstParentWithChild<TParent extends { id: string }, TChild>(
  parents: readonly TParent[],
  childrenByParent: readonly (readonly TChild[] | undefined)[],
  matches: (child: TChild) => boolean
): TParent | null {
  for (const [index, parent] of parents.entries()) {
    const children = childrenByParent[index]
    if (children?.some(matches)) {
      return parent
    }
  }
  return null
}
