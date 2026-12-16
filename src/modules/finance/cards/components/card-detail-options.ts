import type { RecordOption } from "@/src/modules/finance/shared/components/record-options-sheet"
import {
  ArchiveIcon,
  CreditCardIcon,
  HistoryIcon,
  LandmarkIcon,
  PencilIcon,
  ScaleIcon,
  Trash2Icon,
} from "lucide-react"

export type CardDetailOptionActions = {
  onPay: () => void
  onReconcile: () => void
  onEdit: () => void
  onAdjustBalance: () => void
  onHistory: () => void
  onArchive: () => void
  onDelete: () => void
}

export type CardDetailOptionsInput = {
  isCredit: boolean
  busy: boolean
  actions: CardDetailOptionActions
}

export function buildCardDetailOptions({
  isCredit,
  busy,
  actions,
}: CardDetailOptionsInput): RecordOption[] {
  return [
    ...(isCredit
      ? [
          {
            id: "pay",
            title: "Pagar tarjeta",
            icon: CreditCardIcon,
            quickAction: true,
            onPress: actions.onPay,
          },
          {
            id: "reconcile",
            title: "Conciliar",
            icon: LandmarkIcon,
            onPress: actions.onReconcile,
          },
        ]
      : []),
    {
      id: "edit",
      title: "Editar tarjeta",
      icon: PencilIcon,
      onPress: actions.onEdit,
    },
    {
      id: "balance",
      title: "Ajustar saldo",
      icon: ScaleIcon,
      onPress: actions.onAdjustBalance,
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
