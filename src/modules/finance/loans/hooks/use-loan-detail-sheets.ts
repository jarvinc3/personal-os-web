"use client"

import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { useLoanSchedule } from "@/src/modules/finance/shared/hooks/use-loan-installments"
import { useSheetListEntity } from "@/src/modules/finance/shared/hooks/use-sheet-entity"
import type { FinanceLoanInstallment } from "@/src/modules/finance/shared/types/entities"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"

type LoanDetailSheetsOptions = {
  loanId: string
  installments: readonly FinanceLoanInstallment[]
  installmentsPending: boolean
}

/** Sheets opened from the loan detail, with the installment each one shows. */
export function useLoanDetailSheets({
  loanId,
  installments,
  installmentsPending,
}: LoanDetailSheetsOptions) {
  const options = useSheetParam(FINANCE_SHEET_KEYS.loanOptions)
  const prepayment = useSheetParam(FINANCE_SHEET_KEYS.loanPrepayment)
  const payment = useSheetParam(FINANCE_SHEET_KEYS.loanPayment)
  const amortization = useSheetParam(FINANCE_SHEET_KEYS.loanAmortization)
  const installment = useSheetParam(FINANCE_SHEET_KEYS.installmentDetail)
  const scheduleQuery = useLoanSchedule(amortization.open, loanId)
  const selectedInstallment = useSheetListEntity(
    installment.open,
    installment.sheetId,
    [...installments],
    installmentsPending,
    installment.setOpen,
    true
  )

  return {
    options,
    prepayment,
    payment,
    amortization,
    installment,
    scheduleQuery,
    selectedInstallment,
  }
}

export type LoanDetailSheetParams = ReturnType<typeof useLoanDetailSheets>
