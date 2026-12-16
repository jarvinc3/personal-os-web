import type { RecordOption } from "@/src/modules/finance/shared/components/record-options-sheet"
import type {
  SwipeAction,
  SwipeActions,
} from "@/src/shared/components/lists/swipe-action-row"
import type { RowContextAction } from "@/src/shared/components/lists/row-context-menu"

/** Las mismas acciones de la entidad, listas para el menú contextual de la fila. */
export function toRowContextActions(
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

/** Como máximo dos acciones rápidas, tomadas de la lista de la entidad. */
export function toSwipeActions(
  options: readonly RecordOption[]
): SwipeActions | null {
  const quick = options.filter((option) => option.quickAction).slice(0, 2)
  const [first, second] = quick
  if (!first) {
    return null
  }
  if (!second) {
    return [swipeAction(first)]
  }
  return [swipeAction(first), swipeAction(second)]
}

function swipeAction(option: RecordOption): SwipeAction {
  return {
    id: option.id,
    label: option.title,
    icon: option.icon,
    destructive: option.destructive,
    disabled: option.disabled,
    onSelect: option.onPress,
  }
}
