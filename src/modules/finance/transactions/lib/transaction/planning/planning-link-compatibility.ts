import { installmentDueTotal } from "@/src/modules/finance/shared/lib/instruments/loans/loan-payment"
import { parseFinanceMoney } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceLoanInstallment,
  FinanceLoanInstallmentStatus,
  FinanceReceivable,
  FinanceSavingsGoal,
} from "@/src/modules/finance/shared/types/entities.types"

export type PlanningInstallmentCandidate = {
  loanId: string
  lenderName: string
  currency: string
  installment: FinanceLoanInstallment
}

export type PlanningLinkSelection =
  | { kind: "LOAN_INSTALLMENT"; loanId: string; installmentId: string }
  | { kind: "RECEIVABLE_PAYMENT"; receivableId: string }
  | { kind: "SAVINGS_CONTRIBUTION"; goalId: string }

export type PlanningInstallmentTarget = {
  kind: "LOAN_INSTALLMENT"
  loanId: string
  installmentId: string
  installmentNo: number
  lenderName: string
  label: string
  amount: string
  currency: string
  dueDate: string
  status: FinanceLoanInstallmentStatus
}

export type PlanningGoalTarget = {
  kind: "SAVINGS_CONTRIBUTION"
  goalId: string
  label: string
  goal: FinanceSavingsGoal
}

export type PlanningReceivableTarget = {
  kind: "RECEIVABLE_PAYMENT"
  receivableId: string
  label: string
  receivable: FinanceReceivable
}

export type PlanningTarget =
  PlanningInstallmentTarget | PlanningGoalTarget | PlanningReceivableTarget

export type PlanningCompatibilityInput = {
  type: "DEBIT" | "CREDIT"
  accountId: string | null
  cardId: string | null
  currency: string
  amount: string
  status: "PENDING" | "CONFIRMED"
  installments: readonly PlanningInstallmentCandidate[]
  goals: readonly FinanceSavingsGoal[]
  receivables: readonly FinanceReceivable[]
}

export type PlanningCompatibility = {
  isEligible: boolean
  targets: readonly PlanningTarget[]
  reason: string | null
}

const CARD_REASON = "Los pagos con tarjeta no se vinculan aquí."
const PENDING_REASON = "Solo se puede vincular un movimiento confirmado."
const ACCOUNT_REASON = "Requiere cuenta de origen."
const EMPTY_DEBIT_REASON = "No hay cuotas ni metas compatibles."
const EMPTY_CREDIT_REASON = "No hay cobros compatibles."
const AMOUNT_TOLERANCE = 0.005

function isUnpaidInstallment(installment: FinanceLoanInstallment): boolean {
  return (
    installment.status !== "PAID" &&
    installment.paidAt === null &&
    (installment.transactionId ?? null) === null
  )
}

function installmentTarget(
  candidate: PlanningInstallmentCandidate
): PlanningInstallmentTarget {
  const { installment } = candidate
  return {
    kind: "LOAN_INSTALLMENT",
    loanId: candidate.loanId,
    installmentId: installment.id,
    installmentNo: installment.installmentNo,
    lenderName: candidate.lenderName,
    label: `Cuota ${installment.installmentNo}: ${candidate.lenderName}`,
    amount: installment.amount,
    currency: candidate.currency,
    dueDate: installment.dueDate,
    status: installment.status,
  }
}

function goalTarget(goal: FinanceSavingsGoal): PlanningGoalTarget {
  return {
    kind: "SAVINGS_CONTRIBUTION",
    goalId: goal.id,
    label: `Meta: ${goal.name}`,
    goal,
  }
}

function receivableTarget(
  receivable: FinanceReceivable
): PlanningReceivableTarget {
  return {
    kind: "RECEIVABLE_PAYMENT",
    receivableId: receivable.id,
    label: `Cobro: ${receivable.debtorName}`,
    receivable,
  }
}

function installmentMatchesMovement(
  candidate: PlanningInstallmentCandidate,
  currency: string,
  amount: number
): boolean {
  if (candidate.currency.trim().toUpperCase() !== currency) {
    return false
  }
  return amount <= installmentDueTotal(candidate.installment) + AMOUNT_TOLERANCE
}

function debitTargets(input: PlanningCompatibilityInput): PlanningTarget[] {
  const amount = parseFinanceMoney(input.amount)
  const currency = input.currency.trim().toUpperCase()
  const installments =
    amount === null
      ? []
      : input.installments
          .filter(({ installment }) => isUnpaidInstallment(installment))
          .filter((candidate) =>
            installmentMatchesMovement(candidate, currency, amount)
          )
          .map(installmentTarget)
  const goals = input.goals
    .filter(
      (goal) =>
        !goal.isCompleted &&
        goal.mode !== "DEDICATED" &&
        (goal.accountId === null || goal.accountId === input.accountId)
    )
    .map(goalTarget)
  return [...installments, ...goals]
}

function receivableMatchesAmount(
  receivable: FinanceReceivable,
  currency: string,
  amount: number
): boolean {
  if (receivable.currency.trim().toUpperCase() !== currency) {
    return false
  }
  const total = parseFinanceMoney(receivable.amount)
  if (total === null) {
    return false
  }
  const paid = parseFinanceMoney(receivable.paidAmount) ?? 0
  const pending = total - paid
  return pending > 0 && amount <= pending + AMOUNT_TOLERANCE
}

function creditTargets(input: PlanningCompatibilityInput): PlanningTarget[] {
  const amount = parseFinanceMoney(input.amount)
  if (amount === null) {
    return []
  }
  const currency = input.currency.trim().toUpperCase()
  return input.receivables
    .filter(
      (receivable) =>
        receivable.status === "PENDING" || receivable.status === "PARTIAL"
    )
    .filter((receivable) =>
      receivableMatchesAmount(receivable, currency, amount)
    )
    .map(receivableTarget)
}

/**
 * Destinos de planificación que acepta el backend para este movimiento. La
 * regla es pura: recibe los datos ya cargados y devuelve lo que se puede
 * ofrecer, con el motivo cuando no hay nada.
 */
export function planningCompatibility(
  input: PlanningCompatibilityInput
): PlanningCompatibility {
  if (input.status !== "CONFIRMED") {
    return { isEligible: false, targets: [], reason: PENDING_REASON }
  }
  if (input.cardId) {
    return { isEligible: false, targets: [], reason: CARD_REASON }
  }
  if (!input.accountId) {
    return { isEligible: false, targets: [], reason: ACCOUNT_REASON }
  }
  const targets =
    input.type === "DEBIT" ? debitTargets(input) : creditTargets(input)
  if (targets.length === 0) {
    return {
      isEligible: true,
      targets,
      reason: input.type === "DEBIT" ? EMPTY_DEBIT_REASON : EMPTY_CREDIT_REASON,
    }
  }
  return { isEligible: true, targets, reason: null }
}

export function planningTargetMatchesSelection(
  target: PlanningTarget,
  selection: PlanningLinkSelection
): boolean {
  switch (target.kind) {
    case "LOAN_INSTALLMENT":
      return (
        selection.kind === "LOAN_INSTALLMENT" &&
        target.loanId === selection.loanId &&
        target.installmentId === selection.installmentId
      )
    case "SAVINGS_CONTRIBUTION":
      return (
        selection.kind === "SAVINGS_CONTRIBUTION" &&
        target.goalId === selection.goalId
      )
    case "RECEIVABLE_PAYMENT":
      return (
        selection.kind === "RECEIVABLE_PAYMENT" &&
        target.receivableId === selection.receivableId
      )
    default: {
      const unhandled: never = target
      throw new Error(
        `Destino de planificación no manejado: ${String(unhandled)}`
      )
    }
  }
}

export function isPlanningSelectionCompatible(
  selection: PlanningLinkSelection,
  targets: readonly PlanningTarget[]
): boolean {
  return targets.some((target) =>
    planningTargetMatchesSelection(target, selection)
  )
}

export function planningSelectionFromTarget(
  target: PlanningTarget
): PlanningLinkSelection {
  switch (target.kind) {
    case "LOAN_INSTALLMENT":
      return {
        kind: "LOAN_INSTALLMENT",
        loanId: target.loanId,
        installmentId: target.installmentId,
      }
    case "SAVINGS_CONTRIBUTION":
      return { kind: "SAVINGS_CONTRIBUTION", goalId: target.goalId }
    case "RECEIVABLE_PAYMENT":
      return {
        kind: "RECEIVABLE_PAYMENT",
        receivableId: target.receivableId,
      }
    default: {
      const unhandled: never = target
      throw new Error(
        `Destino de planificación no manejado: ${String(unhandled)}`
      )
    }
  }
}

/** Body exacto de `POST /finance/transactions/:id/link`. */
export function toPlanningLinkBody(
  selection: PlanningLinkSelection
): PlanningLinkSelection {
  switch (selection.kind) {
    case "LOAN_INSTALLMENT":
      return {
        kind: "LOAN_INSTALLMENT",
        loanId: selection.loanId,
        installmentId: selection.installmentId,
      }
    case "SAVINGS_CONTRIBUTION":
      return { kind: "SAVINGS_CONTRIBUTION", goalId: selection.goalId }
    case "RECEIVABLE_PAYMENT":
      return {
        kind: "RECEIVABLE_PAYMENT",
        receivableId: selection.receivableId,
      }
    default: {
      const unhandled: never = selection
      throw new Error(
        `Vínculo de planificación no manejado: ${String(unhandled)}`
      )
    }
  }
}

/**
 * Vínculo que se manda después de crear el movimiento. En edición no aplica y
 * sin selección no se llama al endpoint de vínculo.
 */
export function planningLinkRequest(input: {
  isEdit: boolean
  transactionId: string
  selection: PlanningLinkSelection | null
}): { transactionId: string; body: PlanningLinkSelection } | null {
  if (input.isEdit || input.selection === null) {
    return null
  }
  return {
    transactionId: input.transactionId,
    body: toPlanningLinkBody(input.selection),
  }
}
