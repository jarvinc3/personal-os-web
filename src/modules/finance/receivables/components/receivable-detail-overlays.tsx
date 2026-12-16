"use client"

import {
  buildReceivableDetailOptions,
  RECEIVABLE_DELETE_DESCRIPTION,
  type ReceivableOptionActions,
} from "@/src/modules/finance/receivables/lib/receivable-detail-options"
import { ReceivablePaymentSheet } from "@/src/modules/finance/receivables/components/receivable-payment-sheet"
import { ReceivableSheet } from "@/src/modules/finance/receivables/components/receivable-sheet"
import { Money } from "@/src/modules/finance/shared/components/money"
import { RecordOptionsSheet } from "@/src/modules/finance/shared/components/record-options-sheet"
import type { RecordRemovalDialogsProps } from "@/src/modules/finance/shared/components/record-removal-dialogs"
import { RecordRemovalDialogs } from "@/src/modules/finance/shared/components/record-removal-dialogs"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceReceivable } from "@/src/modules/finance/shared/types/entities.types"
import type { useSheetParam } from "@/src/shared/hooks/use-sheet-params"

type ReceivableDetailOverlaysProps = {
  receivable: FinanceReceivable
  money: FinanceMoneyDisplay
  outstanding: number
  baseCurrency: string
  formPending: boolean
  formSheet: ReturnType<typeof useSheetParam>
  paymentSheet: ReturnType<typeof useSheetParam>
  optionsSheet: ReturnType<typeof useSheetParam>
  dialogs: Omit<RecordRemovalDialogsProps, "deleteDescription">
  actions: ReceivableOptionActions
  cancelPending: boolean
  writeOffPending: boolean
  deletePending: boolean
}

export function ReceivableDetailOverlays({
  receivable,
  money,
  outstanding,
  baseCurrency,
  formPending,
  formSheet,
  paymentSheet,
  optionsSheet,
  dialogs,
  actions,
  cancelPending,
  writeOffPending,
  deletePending,
}: ReceivableDetailOverlaysProps) {
  return (
    <>
      <RecordOptionsSheet
        open={optionsSheet.open}
        onOpenChange={optionsSheet.setOpen}
        description={receivable.debtorName}
        options={buildReceivableDetailOptions({
          receivable,
          actions,
          cancelPending,
          writeOffPending,
          deletePending,
        })}
      />

      <RecordRemovalDialogs
        {...dialogs}
        deleteDescription={RECEIVABLE_DELETE_DESCRIPTION}
      />

      <ReceivablePaymentSheet
        open={paymentSheet.open}
        onOpenChange={paymentSheet.setOpen}
        receivableId={receivable.id}
        debtorName={receivable.debtorName}
        currency={receivable.currency}
        display={money}
        outstanding={outstanding > 0 ? outstanding : undefined}
        outstandingLabel={
          outstanding > 0 ? (
            <Money value={outstanding} display={money} />
          ) : undefined
        }
      />

      <ReceivableSheet
        open={formSheet.open}
        onOpenChange={formSheet.setOpen}
        receivable={receivable}
        defaultCurrency={baseCurrency}
        pending={formPending}
      />
    </>
  )
}
