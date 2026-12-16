import type { RowContextAction } from "@/src/shared/components/lists/row-context-menu"
import type {
  SwipeAction,
  SwipeActions,
} from "@/src/shared/components/lists/swipe-action-row"

/**
 * Una acción de la entidad: la misma lista alimenta su menú contextual y el
 * deslizar de la fila. La superficie que la pinta no decide orden ni color.
 */
export type RowAction = RowContextAction & {
  /** También se revela al deslizar la fila (máximo dos por entidad). */
  readonly quickAction?: boolean
}

/** Las acciones rápidas de la lista, sin pasar de dos; `null` si no hay ninguna. */
export function swipeActionsFor(
  actions: readonly RowAction[]
): SwipeActions | null {
  const quick = actions.filter((action) => action.quickAction)
  if (quick.length > 2) {
    throw new Error(
      `Una fila deslizable muestra una o dos acciones, no ${quick.length}.`
    )
  }
  const available = quick.filter((action) => !action.disabled)
  if (available.length === 0) {
    return null
  }
  const mapped: SwipeAction[] = available.map((action) => ({
    id: action.id,
    label: action.label,
    icon: action.icon,
    destructive: action.destructive,
    onSelect: action.onSelect,
  }))
  return mapped.length === 1 ? [mapped[0]!] : [mapped[0]!, mapped[1]!]
}
