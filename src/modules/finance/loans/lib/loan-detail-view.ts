import { countLabel } from "@/src/modules/finance/shared/lib/count-label"
import { formatRatePercentLabel } from "@/src/modules/finance/shared/lib/interest-rate"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money"
import { nextUnpaidInstallment } from "@/src/modules/finance/shared/lib/loan-payment"
import { loanProgressSummary } from "@/src/modules/finance/shared/lib/planning-lists"
import type {
  FinanceAccount,
  FinanceInstitution,
  FinanceLoan,
  FinanceLoanInstallment,
} from "@/src/modules/finance/shared/types/entities"
import { ACCENT_FALLBACK_COLOR } from "@/src/shared/lib/accent-gradient"

type LoanDetailViewInput = {
  loan: FinanceLoan | null
  institutions: readonly FinanceInstitution[] | undefined
  accounts: readonly FinanceAccount[] | undefined
  installments: readonly FinanceLoanInstallment[]
  display: FinanceMoneyDisplay
}

type LoanAccounts = {
  institution: FinanceInstitution | null
  paymentAccount: FinanceAccount | null
  disbursementAccount: FinanceAccount | null
}

export type LoanDetailView = {
  title: string
  institution: FinanceInstitution | null
  paymentAccount: FinanceAccount | null
  disbursementAccount: FinanceAccount | null
  accent: string
  money: FinanceMoneyDisplay
  nextInstallment: FinanceLoanInstallment | null
  paidOff: boolean
  progress: number
  rateLabel: string
  installmentCountLabel: string
}

function findAccount(
  accounts: readonly FinanceAccount[] | undefined,
  accountId: string | null
): FinanceAccount | null {
  if (!accountId) {
    return null
  }
  return (accounts ?? []).find((account) => account.id === accountId) ?? null
}

function loanAccounts({
  loan,
  institutions,
  accounts,
}: LoanDetailViewInput): LoanAccounts {
  if (!loan) {
    return {
      institution: null,
      paymentAccount: null,
      disbursementAccount: null,
    }
  }
  return {
    institution: loan.institutionId
      ? ((institutions ?? []).find((item) => item.id === loan.institutionId) ??
        null)
      : null,
    paymentAccount: findAccount(accounts, loan.accountId),
    disbursementAccount: findAccount(accounts, loan.disbursementAccountId),
  }
}

function loanTitle(loan: FinanceLoan | null): string {
  if (!loan) {
    return "Préstamo"
  }
  return loan.name?.trim() || loan.lenderName || "Préstamo"
}

function loanMoney(
  loan: FinanceLoan | null,
  display: FinanceMoneyDisplay
): FinanceMoneyDisplay {
  if (!loan) {
    return display
  }
  return { ...display, currency: loan.currency }
}

function loanAccent(institution: FinanceInstitution | null): string {
  if (!institution) {
    return ACCENT_FALLBACK_COLOR
  }
  return institution.color ?? ACCENT_FALLBACK_COLOR
}

/** Derived values of the loan detail: parties, money, progress and labels. */
export function buildLoanDetailView(
  input: LoanDetailViewInput
): LoanDetailView {
  const { loan, installments, display } = input
  const accounts = loanAccounts(input)
  const summary = loan ? loanProgressSummary(loan) : null

  return {
    title: loanTitle(loan),
    ...accounts,
    accent: loanAccent(accounts.institution),
    money: loanMoney(loan, display),
    nextInstallment: nextUnpaidInstallment([...installments]),
    paidOff: summary ? summary.paidOff : false,
    progress: summary ? (summary.progress ?? 0) : 0,
    rateLabel: formatRatePercentLabel(loan ? loan.interestRate : null),
    installmentCountLabel: loan
      ? `${loan.paidInstallments}/${countLabel(loan.totalInstallments, "installment")}`
      : "",
  }
}
