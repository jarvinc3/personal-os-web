import type { RecordOption } from "@/src/modules/finance/shared/components/record-options-sheet"
import { PencilIcon, Trash2Icon } from "lucide-react"

export type BudgetDetailOptionActions = {
  onEdit: () => void
  onDelete: () => void
}

export type BudgetDetailOptionsInput = {
  busy: boolean
  actions: BudgetDetailOptionActions
}

export function buildBudgetDetailScreenActions({
  openBudgetSheet,
  requestDelete,
}: {
  openBudgetSheet: () => void
  requestDelete: () => void
}): BudgetDetailOptionActions {
  return {
    onEdit: openBudgetSheet,
    onDelete: requestDelete,
  }
}

export function buildBudgetDetailOptions({
  busy,
  actions,
}: BudgetDetailOptionsInput): RecordOption[] {
  return [
    {
      id: "edit",
      title: "Editar presupuesto",
      icon: PencilIcon,
      quickAction: true,
      onPress: actions.onEdit,
    },
    {
      id: "delete",
      title: "Eliminar",
      icon: Trash2Icon,
      destructive: true,
      quickAction: true,
      disabled: busy,
      onPress: actions.onDelete,
    },
  ]
}
