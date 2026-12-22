import {
  CheckIcon,
  ClockIcon,
  RotateCcwIcon,
  Trash2Icon,
  type LucideIcon,
} from "lucide-react"

import {
  TRANSACTION_BULK_ACTIONS,
  type BulkActionAvailability,
  type TransactionBulkAction,
} from "@/src/modules/finance/transactions/lib/transaction/selection/transaction-bulk-actions"
import type {
  TabBarSelectionAction,
  TabBarSelectionTone,
} from "@/src/shared/context/tab-bar-context"

const ACTION_LAYOUT: Record<
  TransactionBulkAction,
  {
    readonly label: string
    readonly icon: LucideIcon
    readonly tone: TabBarSelectionTone
  }
> = {
  confirm: { label: "Confirmar", icon: CheckIcon, tone: "success" },
  unconfirm: { label: "Pendiente", icon: ClockIcon, tone: "warning" },
  reverse: { label: "Reversar", icon: RotateCcwIcon, tone: "info" },
  delete: { label: "Eliminar", icon: Trash2Icon, tone: "danger" },
}

type TransactionSelectionActionsInput = {
  availability: BulkActionAvailability
  running: boolean
  onRequest: (action: TransactionBulkAction) => void
}

/**
 * Las cuatro acciones en lote tal como las pinta el tab bar en modo selección.
 * Cada una se habilita solo si la selección entera la acepta y todas quedan
 * deshabilitadas mientras corre una.
 */
export function transactionSelectionActions({
  availability,
  running,
  onRequest,
}: TransactionSelectionActionsInput): TabBarSelectionAction[] {
  return TRANSACTION_BULK_ACTIONS.map((action) => ({
    id: action,
    label: ACTION_LAYOUT[action].label,
    icon: ACTION_LAYOUT[action].icon,
    tone: ACTION_LAYOUT[action].tone,
    variant: "outline" as const,
    disabled: running || !availability[action],
    onSelect: () => onRequest(action),
  }))
}
