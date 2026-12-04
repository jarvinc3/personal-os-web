"use client"

import type { LoanDetailInstallments } from "@/src/modules/finance/loans/hooks/use-loan-detail"
import { LoanDetailInstallmentList } from "@/src/modules/finance/loans/components/loan-detail-installments"
import { LoanDetailSummary } from "@/src/modules/finance/loans/components/loan-detail-summary"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money"
import type {
  FinanceAccount,
  FinanceInstitution,
  FinanceLoan,
  FinanceLoanInstallment,
} from "@/src/modules/finance/shared/types/entities"

type LoanDetailSectionsProps = {
  loan: FinanceLoan
  institution: FinanceInstitution | null
  paymentAccount: FinanceAccount | null
  disbursementAccount: FinanceAccount | null
  money: FinanceMoneyDisplay
  locale: string
  installments: LoanDetailInstallments
  nextInstallment: FinanceLoanInstallment | null
  onPay: () => void
  onOpenInstallment: (installmentId: string) => void
  onOpenAmortization: () => void
}

/** Party summary and installments of the loan detail. */
export function LoanDetailSections({
  loan,
  institution,
  paymentAccount,
  disbursementAccount,
  money,
  locale,
  installments,
  nextInstallment,
  onPay,
  onOpenInstallment,
  onOpenAmortization,
}: LoanDetailSectionsProps) {
  return (
    <>
      <LoanDetailSummary
        loan={loan}
        institution={institution}
        paymentAccount={paymentAccount}
        disbursementAccount={disbursementAccount}
        money={money}
      />
      <LoanDetailInstallmentList
        loan={loan}
        money={money}
        locale={locale}
        installments={installments}
        nextInstallment={nextInstallment}
        onPay={onPay}
        onOpenInstallment={onOpenInstallment}
        onOpenAmortization={onOpenAmortization}
      />
    </>
  )
}
