import type { RecordOption } from "@/src/modules/finance/shared/components/record-options-sheet"
import {
  ArchiveIcon,
  HandCoinsIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react"

export const LOAN_DELETE_DESCRIPTION =
  "Se borran sus cuotas y su calendario de pagos. No se puede deshacer."

export type LoanDetailOptionActions = {
  onPrepay: () => void
  onEdit: () => void
  onArchive: () => void
  onDelete: () => void
}

export type LoanDetailOptionsInput = {
  busy: boolean
  isActive: boolean
  actions: LoanDetailOptionActions
}

export function buildLoanInstallmentPaymentAction({
  openPayment,
}: {
  openPayment: () => void
}): () => void {
  return openPayment
}

export function buildLoanDetailOptions({
  busy,
  isActive,
  actions,
}: LoanDetailOptionsInput): RecordOption[] {
  return [
    {
      id: "prepay",
      title: "Abonar a capital",
      icon: HandCoinsIcon,
      quickAction: true,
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
      quickAction: true,
      disabled: busy || !isActive,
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
