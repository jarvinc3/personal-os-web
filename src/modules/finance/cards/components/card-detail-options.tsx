"use client"

import type { RecordOption } from "@/src/modules/finance/shared/components/record-options-sheet"
import { RecordOptionsSheet } from "@/src/modules/finance/shared/components/record-options-sheet"
import {
  ArchiveIcon,
  CreditCardIcon,
  HistoryIcon,
  LandmarkIcon,
  PencilIcon,
  ScaleIcon,
  Trash2Icon,
} from "lucide-react"

type CardDetailOptionActions = {
  onPay: () => void
  onReconcile: () => void
  onEdit: () => void
  onAdjustBalance: () => void
  onHistory: () => void
  onArchive: () => void
  onDelete: () => void
}

type CardDetailOptionsProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  name: string
  isCredit: boolean
  busy: boolean
  actions: CardDetailOptionActions
}

/** Rows of the card options sheet. */
function buildCardDetailOptions({
  isCredit,
  busy,
  actions,
}: Pick<
  CardDetailOptionsProps,
  "isCredit" | "busy" | "actions"
>): RecordOption[] {
  return [
    ...(isCredit
      ? [
          {
            id: "pay",
            title: "Pagar tarjeta",
            icon: CreditCardIcon,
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

/** Options sheet of the card detail. */
export function CardDetailOptions({
  open,
  onOpenChange,
  name,
  isCredit,
  busy,
  actions,
}: CardDetailOptionsProps) {
  return (
    <RecordOptionsSheet
      open={open}
      onOpenChange={onOpenChange}
      description={name}
      options={buildCardDetailOptions({ isCredit, busy, actions })}
    />
  )
}
