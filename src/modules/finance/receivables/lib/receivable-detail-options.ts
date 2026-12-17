import type { RecordOption } from "@/src/modules/finance/shared/components/record-options-sheet"
import type { FinanceReceivable } from "@/src/modules/finance/shared/types/entities.types"
import {
  ArchiveIcon,
  HandCoinsIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react"

export const RECEIVABLE_DELETE_DESCRIPTION =
  "Se borra su historial de cobros. No se puede deshacer."

export type ReceivableOptionActions = {
  onEdit: () => void
  onCancel: () => void | Promise<void>
  onWriteOff: () => void | Promise<void>
  onDelete: () => void
}

export function buildReceivableDetailScreenActions({
  openForm,
  onCancel,
  onWriteOff,
  requestDelete,
}: {
  openForm: () => void
  onCancel: ReceivableOptionActions["onCancel"]
  onWriteOff: ReceivableOptionActions["onWriteOff"]
  requestDelete: () => void
}): ReceivableOptionActions {
  return {
    onEdit: openForm,
    onCancel,
    onWriteOff,
    onDelete: requestDelete,
  }
}

export type ReceivableDetailOptionsInput = {
  receivable: FinanceReceivable
  actions: ReceivableOptionActions
  cancelPending: boolean
  writeOffPending: boolean
  deletePending: boolean
}

export function buildReceivableDetailOptions({
  receivable,
  actions,
  cancelPending,
  writeOffPending,
  deletePending,
}: ReceivableDetailOptionsInput): RecordOption[] {
  return [
    {
      id: "edit",
      title: "Editar cobro",
      icon: PencilIcon,
      quickAction: true,
      onPress: () => void actions.onEdit(),
    },
    {
      id: "cancel",
      title: "Cancelar cobro",
      icon: ArchiveIcon,
      quickAction: true,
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
