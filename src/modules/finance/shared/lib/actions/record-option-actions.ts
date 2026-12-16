import type { RecordOption } from "@/src/modules/finance/shared/components/record-options-sheet"
import type { RowContextAction } from "@/src/shared/components/lists/row-context-menu"
import type {
  SwipeAction,
  SwipeActions,
} from "@/src/shared/components/lists/swipe-action-row"

/** Las acciones de la lista de la entidad, en el orden en que viven en ella. */
export function recordOptionsToRowActions(
  options: readonly RecordOption[]
): RowContextAction[] {
  return options.map((option) => ({
    id: option.id,
    label: option.title,
    icon: option.icon,
    destructive: option.destructive,
    disabled: option.disabled,
    onSelect: option.onPress,
  }))
}

function toSwipeAction(option: RecordOption): SwipeAction {
  return {
    id: option.id,
    label: option.title,
    icon: option.icon,
    destructive: option.destructive,
    onSelect: option.onPress,
  }
}

/** Las acciones rápidas de la lista, sin pasar de dos; `null` si no hay ninguna. */
export function recordOptionsToSwipeActions(
  options: readonly RecordOption[]
): SwipeActions | null {
  const quickOptions = options.filter((option) => option.quickAction)
  if (quickOptions.length > 2) {
    throw new Error(
      `Una fila deslizable muestra una o dos acciones, no ${quickOptions.length}.`
    )
  }
  const available = quickOptions.filter((option) => !option.disabled)
  if (available.length === 0) {
    return null
  }
  const actions = available.map(toSwipeAction)
  return actions.length === 1 ? [actions[0]!] : [actions[0]!, actions[1]!]
}
