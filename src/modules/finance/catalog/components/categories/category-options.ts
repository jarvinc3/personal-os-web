import type { RecordOption } from "@/src/modules/finance/shared/components/record-options-sheet"
import type { FinanceCategory } from "@/src/modules/finance/shared/types/entities.types"
import { PencilIcon, Trash2Icon, UnlinkIcon } from "lucide-react"

export type CategoryOptionId = "edit" | "unlink" | "delete"

export type CategoryOption = RecordOption & {
  id: CategoryOptionId
}

type CategoryOptionActions = {
  onEdit: () => void
  onUnlink: () => void
  onDelete: () => void
}

type CategoryOptionsInput = {
  category: FinanceCategory
  busy: boolean
  actions: CategoryOptionActions
}

export function buildCategoryOptions({
  category,
  busy,
  actions,
}: CategoryOptionsInput): CategoryOption[] {
  const options: CategoryOption[] = [
    {
      id: "edit",
      title: category.isSystem ? "Ver categoría" : "Editar categoría",
      icon: PencilIcon,
      quickAction: !category.isSystem,
      onPress: actions.onEdit,
    },
  ]

  if (category.parentId && !category.isSystem) {
    options.push({
      id: "unlink",
      title: "Quitar como subcategoría",
      icon: UnlinkIcon,
      disabled: busy,
      onPress: actions.onUnlink,
    })
  }

  if (!category.isSystem) {
    options.push({
      id: "delete",
      title: "Eliminar categoría",
      icon: Trash2Icon,
      destructive: true,
      quickAction: true,
      disabled: busy,
      onPress: actions.onDelete,
    })
  }

  return options
}
