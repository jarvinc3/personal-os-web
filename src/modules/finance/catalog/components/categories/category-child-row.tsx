"use client"

import { Reorder, useDragControls } from "framer-motion"

import { CategoryDragHandle } from "@/src/modules/finance/catalog/components/categories/category-drag-handle"
import { EntityActionRow } from "@/src/modules/finance/shared/components/entity-action-row"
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
        <EntityActionRow options={optionsFor(category)}>
          {content}
        </EntityActionRow>
      ) : (
        content
      )}
    </Reorder.Item>
  )
}
