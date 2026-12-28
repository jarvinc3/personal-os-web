import type { RecordOption } from "@/src/modules/finance/shared/components/record-options-sheet"
import type { FinanceSavingsGoalMode } from "@/src/modules/finance/shared/types/entities.types"
import { BanknoteIcon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react"

export const SAVINGS_GOAL_DELETE_DESCRIPTION =
  "Se borran sus aportes. Puedes deshacerlo después."

export const SAVINGS_GOAL_DEDICATED_DELETE_DESCRIPTION =
  "La cuenta y su dinero se conservan. Puedes deshacerlo después."

export function savingsGoalDeleteDescription(
  mode: FinanceSavingsGoalMode | null | undefined
): string {
  return mode === "DEDICATED"
    ? SAVINGS_GOAL_DEDICATED_DELETE_DESCRIPTION
    : SAVINGS_GOAL_DELETE_DESCRIPTION
}

export type SavingsGoalDetailOptionActions = {
  onAddContribution: () => void
  onWithdraw: () => void
  onEdit: () => void
  onDelete: () => void
}

export type SavingsGoalDetailOptionsInput = {
  busy: boolean
  mode: FinanceSavingsGoalMode
  actions: SavingsGoalDetailOptionActions
}

export function buildSavingsGoalDetailScreenActions({
  openGoal,
  openContribution,
  openWithdrawal,
  requestDelete,
}: {
  openGoal: () => void
  openContribution: () => void
  openWithdrawal: () => void
  requestDelete: () => void
}): SavingsGoalDetailOptionActions {
  return {
    onAddContribution: openContribution,
    onWithdraw: openWithdrawal,
    onEdit: openGoal,
    onDelete: requestDelete,
  }
}

export function buildSavingsGoalDetailOptions({
  busy,
  mode,
  actions,
}: SavingsGoalDetailOptionsInput): RecordOption[] {
  const options: RecordOption[] = []
  if (mode !== "DEDICATED") {
    options.push(
      {
        id: "add-contribution",
        title: "Agregar aporte",
        icon: PlusIcon,
        quickAction: true,
        onPress: actions.onAddContribution,
      },
      {
        id: "withdraw",
        title: "Retirar dinero",
        icon: BanknoteIcon,
        quickAction: true,
        onPress: actions.onWithdraw,
      }
    )
  }
  options.push(
    {
      id: "edit",
      title: "Editar meta",
      icon: PencilIcon,
      onPress: actions.onEdit,
    },
    {
      id: "delete",
      title: "Eliminar",
      icon: Trash2Icon,
      destructive: true,
      disabled: busy,
      onPress: actions.onDelete,
    }
  )
  return options
}
