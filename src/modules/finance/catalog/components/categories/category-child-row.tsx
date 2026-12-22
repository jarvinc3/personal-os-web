"use client"

import { Reorder, useDragControls } from "framer-motion"

import { CategoryDragHandle } from "@/src/modules/finance/catalog/components/categories/category-drag-handle"
import { recordOptionsToRowActions } from "@/src/modules/finance/shared/lib/actions/record-option-actions"
import { RowActionSurface } from "@/src/shared/components/lists/row-actions"
import { CategoryCard } from "@/src/modules/finance/shared/components/category-card"
import type { RecordOption } from "@/src/modules/finance/shared/components/record-options-sheet"
import type { FinanceCategory } from "@/src/modules/finance/shared/types/entities.types"

type CategoryChildRowProps = {
  category: FinanceCategory
  parentColor?: string | null
  onEdit?: (category: FinanceCategory) => void
  optionsFor?: (category: FinanceCategory) => RecordOption[]
}

export function CategoryChildRow({
  category,
  parentColor,
  onEdit,
  optionsFor,
}: CategoryChildRowProps) {
  const controls = useDragControls()
  const content = (
    <CategoryCard
      name={category.name}
      icon={category.icon}
      color={category.color ?? parentColor}
      isSystem={category.isSystem}
      onPress={onEdit ? () => onEdit(category) : undefined}
      showOwnership
      trailing={
        <CategoryDragHandle onPointerDown={(event) => controls.start(event)} />
      }
    />
  )

  return (
    <Reorder.Item
      value={category.id}
      dragListener={false}
      dragControls={controls}
      className="list-none"
    >
      {optionsFor ? (
        <RowActionSurface
          actions={recordOptionsToRowActions(optionsFor(category))}
        >
          {content}
        </RowActionSurface>
      ) : (
        content
      )}
    </Reorder.Item>
  )
}
