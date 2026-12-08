"use client"

import { UnlinkIcon } from "lucide-react"
import { Reorder, useDragControls } from "framer-motion"

import { CategoryDragHandle } from "@/src/modules/finance/catalog/components/categories/category-drag-handle"
import { CategoryCard } from "@/src/modules/finance/shared/components/category-card"
import type { FinanceCategory } from "@/src/modules/finance/shared/types/entities.types"

type CategoryChildRowProps = {
  category: FinanceCategory
  parentColor?: string | null
  onEdit?: (category: FinanceCategory) => void
  onUnlink?: (category: FinanceCategory) => void
  unlinking: boolean
}

export function CategoryChildRow({
  category,
  parentColor,
  onEdit,
  onUnlink,
  unlinking,
}: CategoryChildRowProps) {
  const controls = useDragControls()
  return (
    <Reorder.Item
      value={category.id}
      dragListener={false}
      dragControls={controls}
      className="list-none"
    >
      <CategoryCard
        name={category.name}
        icon={category.icon}
        color={category.color ?? parentColor}
        isSystem={category.isSystem}
        onPress={onEdit ? () => onEdit(category) : undefined}
        trailing={
          <>
            {onUnlink && !category.isSystem ? (
              <button
                type="button"
                aria-label="Quitar como subcategoría"
                className="flex size-8 shrink-0 items-center justify-center text-muted-foreground disabled:opacity-50"
                disabled={unlinking}
                onClick={() => onUnlink(category)}
              >
                <UnlinkIcon className="size-4" />
              </button>
            ) : null}
            <CategoryDragHandle
              onPointerDown={(event) => controls.start(event)}
            />
          </>
        }
      />
    </Reorder.Item>
  )
}
