"use client"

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
import {
  SelectionActionBar,
  type SelectionAction,
} from "@/src/shared/components/shell/selection-action-bar"

const ACTION_LAYOUT: Record<
  TransactionBulkAction,
  { readonly label: string; readonly icon: LucideIcon }
> = {
  confirm: { label: "Confirmar", icon: CheckIcon },
  unconfirm: { label: "Marcar pendiente", icon: ClockIcon },
  reverse: { label: "Reversar", icon: RotateCcwIcon },
  delete: { label: "Eliminar", icon: Trash2Icon },
}

type TransactionSelectionBarProps = {
  count: number
  availability: BulkActionAvailability
  running: boolean
  onRequest: (action: TransactionBulkAction) => void
  onClear: () => void
}

/**
 * Las cuatro acciones en lote. Cada una se habilita solo si la selección
 * entera la acepta, y todas quedan deshabilitadas mientras corre una.
 */
export function TransactionSelectionBar({
  count,
  availability,
  running,
  onRequest,
  onClear,
}: TransactionSelectionBarProps) {
  const actions: SelectionAction[] = TRANSACTION_BULK_ACTIONS.map((action) => ({
    id: action,
    label: ACTION_LAYOUT[action].label,
    icon: ACTION_LAYOUT[action].icon,
    disabled: running || !availability[action],
    onSelect: () => onRequest(action),
  }))

  return (
    <SelectionActionBar
      selection={{ count }}
      actions={actions}
      onClear={onClear}
      clearDisabled={running}
    />
  )
}
