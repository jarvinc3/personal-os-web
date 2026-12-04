"use client"

import type { LoanDetailSheetParams } from "@/src/modules/finance/loans/hooks/use-loan-detail-sheets"
import { InstallmentDetailSheet } from "@/src/modules/finance/loans/components/installment-detail-sheet"
import { LoanAmortizationSheet } from "@/src/modules/finance/loans/components/amortization-sheet"
import { LoanPaymentSheet } from "@/src/modules/finance/loans/components/loan-payment-sheet"
import { LoanPrepaymentSheet } from "@/src/modules/finance/loans/components/loan-prepayment-sheet"
import type { RecordRemovalDialogsProps } from "@/src/modules/finance/shared/components/record-removal-dialogs"
import { RecordRemovalDialogs } from "@/src/modules/finance/shared/components/record-removal-dialogs"
import { RecordOptionsSheet } from "@/src/modules/finance/shared/components/record-options-sheet"
import type { RecordOption } from "@/src/modules/finance/shared/components/record-options-sheet"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money"
import type {
  FinanceLoan,
  FinanceLoanInstallment,
} from "@/src/modules/finance/shared/types/entities"
import {
  ArchiveIcon,
  HandCoinsIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react"

type LoanDetailOptionActions = {
  onPrepay: () => void
  onEdit: () => void
  onArchive: () => void
  onDelete: () => void
}

type LoanDetailOverlaysProps = {
  loan: FinanceLoan
  money: FinanceMoneyDisplay
  installments: readonly FinanceLoanInstallment[]
  nextInstallment: FinanceLoanInstallment | null
  sheetParams: LoanDetailSheetParams
  busy: boolean
  dialogs: Omit<RecordRemovalDialogsProps, "deleteDescription">
  actions: LoanDetailOptionActions
}

const DELETE_DESCRIPTION =
  "Se borran sus cuotas y su calendario de pagos. No se puede deshacer."

function buildLoanDetailOptions({
  busy,
  actions,
}: {
  busy: boolean
  actions: LoanDetailOptionActions
}): RecordOption[] {
  return [
    {
      id: "prepay",
      title: "Abonar a capital",
      icon: HandCoinsIcon,
      onPress: actions.onPrepay,
    },
    {
      id: "edit",
      title: "Editar préstamo",
      icon: PencilIcon,
      onPress: actions.onEdit,
    },
    {
      id: "archive",
      title: "Archivar",
      icon: ArchiveIcon,
      disabled: busy,
      onPress: actions.onArchive,
    },
    {
      id: "delete",
      title: "Eliminar",
      icon: Trash2Icon,
      destructive: true,
      disabled: busy,
      onPress: actions.onDelete,
    },
  ]
}

/** Options, confirmations and sheets of the loan detail. */
export function LoanDetailOverlays({
  loan,
  money,
  installments,
  nextInstallment,
  sheetParams,
  busy,
  dialogs,
  actions,
}: LoanDetailOverlaysProps) {
  const selectedInstallment = sheetParams.selectedInstallment

  return (
    <>
      <RecordOptionsSheet
        open={sheetParams.options.open}
        onOpenChange={sheetParams.options.setOpen}
        description={loan.name?.trim() || loan.lenderName}
        options={buildLoanDetailOptions({ busy, actions })}
      />

      <RecordRemovalDialogs
        {...dialogs}
        deleteDescription={DELETE_DESCRIPTION}
      />

      <InstallmentDetailSheet
        open={sheetParams.installment.open}
        onOpenChange={sheetParams.installment.setOpen}
        installment={selectedInstallment}
        display={money}
        canPay={
          selectedInstallment !== null &&
          nextInstallment !== null &&
          selectedInstallment.id === nextInstallment.id
        }
        onPay={() => {
          sheetParams.installment.setOpen(false)
          sheetParams.payment.setOpen(true)
        }}
      />

      <LoanPaymentSheet
        open={sheetParams.payment.open}
        onOpenChange={sheetParams.payment.setOpen}
        loanId={loan.id}
        lenderName={loan.lenderName}
        currency={loan.currency}
        loanAccountId={loan.accountId}
        installment={nextInstallment}
      />

      <LoanAmortizationSheet
        open={sheetParams.amortization.open}
        onOpenChange={sheetParams.amortization.setOpen}
        installments={sheetParams.scheduleQuery.data ?? [...installments]}
        currentBalance={loan.currentBalance}
        display={money}
      />

      <LoanPrepaymentSheet
        open={sheetParams.prepayment.open}
        onOpenChange={sheetParams.prepayment.setOpen}
        loanId={loan.id}
        lenderName={loan.lenderName}
        currency={loan.currency}
        penaltyPct={loan.prepaymentPenaltyPct}
        loanAccountId={loan.accountId}
        currentInstallments={loan.totalInstallments}
      />
    </>
  )
}
