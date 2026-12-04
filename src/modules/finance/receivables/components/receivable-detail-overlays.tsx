"use client"

import { ReceivablePaymentSheet } from "@/src/modules/finance/receivables/components/receivable-payment-sheet"
import { ReceivableSheet } from "@/src/modules/finance/receivables/components/receivable-sheet"
import { RecordOptionsSheet } from "@/src/modules/finance/shared/components/record-options-sheet"
import type { RecordOption } from "@/src/modules/finance/shared/components/record-options-sheet"
import type { RecordRemovalDialogsProps } from "@/src/modules/finance/shared/components/record-removal-dialogs"
import { RecordRemovalDialogs } from "@/src/modules/finance/shared/components/record-removal-dialogs"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money"
import { formatFinanceMoney } from "@/src/modules/finance/shared/lib/money"
import type { FinanceReceivable } from "@/src/modules/finance/shared/types/entities"
import type { useSheetParam } from "@/src/shared/hooks/use-sheet-params"
import {
  ArchiveIcon,
  HandCoinsIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react"

type ReceivableOptionActions = {
  onEdit: () => void
  onCancel: () => void | Promise<void>
  onWriteOff: () => void | Promise<void>
  onDelete: () => void
}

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

const DELETE_DESCRIPTION =
  "Se borra su historial de cobros. No se puede deshacer."

function buildReceivableOptions({
  receivable,
  actions,
  cancelPending,
  writeOffPending,
  deletePending,
}: Pick<
  ReceivableDetailOverlaysProps,
  | "receivable"
  | "actions"
  | "cancelPending"
  | "writeOffPending"
  | "deletePending"
>): RecordOption[] {
  return [
    {
      id: "edit",
      title: "Editar cobro",
      icon: PencilIcon,
      onPress: () => void actions.onEdit(),
    },
    {
      id: "cancel",
      title: "Cancelar cobro",
      icon: ArchiveIcon,
      disabled: cancelPending || receivable.status === "CANCELLED",
      onPress: () => void actions.onCancel(),
    },
    {
      id: "write-off",
      title: "Castigar deuda",
      icon: HandCoinsIcon,
      disabled: writeOffPending || receivable.status === "WRITTEN_OFF",
      onPress: () => void actions.onWriteOff(),
    },
    {
      id: "delete",
      title: "Eliminar",
      icon: Trash2Icon,
      destructive: true,
      disabled: deletePending,
      onPress: () => void actions.onDelete(),
    },
  ]
}

/** Options, removal confirmation and sheets of the receivable detail. */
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
        options={buildReceivableOptions({
          receivable,
          actions,
          cancelPending,
          writeOffPending,
          deletePending,
        })}
      />

      <RecordRemovalDialogs
        {...dialogs}
        deleteDescription={DELETE_DESCRIPTION}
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
          outstanding > 0 ? formatFinanceMoney(outstanding, money) : undefined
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
