import type { RecordOption } from "@/src/modules/finance/shared/components/record-options-sheet"
import {
  ArchiveIcon,
  HistoryIcon,
  LandmarkIcon,
  PencilIcon,
  ScaleIcon,
  Trash2Icon,
} from "lucide-react"

export type AccountDetailOptionActions = {
  onEdit: () => void
  onAdjustBalance: () => void
  onReconcile: () => void
  onHistory: () => void
  onArchive: () => void
  onDelete: () => void
}

export type AccountDetailOptionsInput = {
  busy: boolean
  actions: AccountDetailOptionActions
}

export function buildAccountDetailOptions({
  busy,
  actions,
}: AccountDetailOptionsInput): RecordOption[] {
  return [
    {
      id: "edit",
      title: "Editar cuenta",
      icon: PencilIcon,
      onPress: actions.onEdit,
    },
    {
      id: "balance",
      title: "Ajustar saldo",
      icon: ScaleIcon,
      quickAction: true,
      onPress: actions.onAdjustBalance,
    },
    {
      id: "reconcile",
      title: "Conciliar",
      icon: LandmarkIcon,
      onPress: actions.onReconcile,
    },
    {
      id: "history",
      title: "Historial",
      icon: HistoryIcon,
      onPress: actions.onHistory,
    },
    {
      id: "archive",
      title: "Archivar",
      icon: ArchiveIcon,
      quickAction: true,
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
