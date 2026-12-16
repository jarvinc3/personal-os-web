import type { RecordOption } from "@/src/modules/finance/shared/components/record-options-sheet"
import type { RowAction } from "@/src/shared/components/lists/row-actions"

/** Las acciones de la lista de la entidad, en el orden en que viven en ella. */
export function recordOptionsToRowActions(
  options: readonly RecordOption[]
): RowAction[] {
  return options.map((option) => ({
    id: option.id,
    label: option.title,
    icon: option.icon,
    destructive: option.destructive,
    disabled: option.disabled,
    quickAction: option.quickAction,
    onSelect: option.onPress,
  }))
}
