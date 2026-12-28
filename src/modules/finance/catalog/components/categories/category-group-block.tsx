"use client"

import { ChevronDownIcon } from "lucide-react"
import { Reorder, useDragControls } from "framer-motion"
import { useMemo, type ReactNode } from "react"

import { CategoryChildRow } from "@/src/modules/finance/catalog/components/categories/category-child-row"
import { CategoryDragHandle } from "@/src/modules/finance/catalog/components/categories/category-drag-handle"
import { recordOptionsToRowActions } from "@/src/modules/finance/shared/lib/actions/record-option-actions"
import { RowActionSurface } from "@/src/shared/components/lists/row-actions"
import type { RecordOption } from "@/src/modules/finance/shared/components/record-options-sheet"
import {
  CategoryCard,
  subcategoryCountLabel,
} from "@/src/modules/finance/shared/components/category-card"
import {
  applyLocalCategoryOrder,
  sortCategoriesNewestFirst,
  type CategoryGroup,
} from "@/src/modules/finance/shared/lib/catalog/category-tree"
import type { FinanceCategory } from "@/src/modules/finance/shared/types/entities.types"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  COLLAPSIBLE_CHEVRON_MOTION_CLASS,
} from "@/src/shared/components/ui/collapsible"
import { cn } from "@/src/shared/lib/utils"

type CategoryGroupBlockProps = {
  group: CategoryGroup<FinanceCategory> & { id: string }
  orderIds: string[]
  onReorderChildren: (parentId: string, nextIds: string[]) => void
  onEdit?: (category: FinanceCategory) => void
  optionsFor?: (category: FinanceCategory) => RecordOption[]
}

export function CategoryGroupBlock({
  group,
  orderIds,
  onReorderChildren,
  onEdit,
  optionsFor,
}: CategoryGroupBlockProps) {
  const controls = useDragControls()
  const { category, children } = group
  const orderedChildren = useMemo(
    () =>
      applyLocalCategoryOrder(sortCategoriesNewestFirst(children), orderIds),
    [children, orderIds]
  )
  const childIds = orderedChildren.map((child) => child.id)

  const card = (item: FinanceCategory, extra?: ReactNode) => {
    const content = (
      <CategoryCard
        name={item.name}
        icon={item.icon}
        color={item.color}
        isSystem={item.isSystem}
        description={
          item.id === category.id && children.length > 0
            ? subcategoryCountLabel(children.length)
            : undefined
        }
        onPress={onEdit ? () => onEdit(item) : undefined}
        trailing={extra}
        showOwnership
      />
    )
    if (!optionsFor) {
      return content
    }
    return (
      <RowActionSurface actions={recordOptionsToRowActions(optionsFor(item))}>
        {content}
      </RowActionSurface>
    )
  }

  const body =
    children.length === 0 ? (
      card(
        category,
        <CategoryDragHandle onPointerDown={(event) => controls.start(event)} />
      )
    ) : (
      <Collapsible className="group/category">
        {card(
          category,
          <>
            <CollapsibleTrigger
              type="button"
              className="flex size-8 shrink-0 items-center justify-center text-muted-foreground"
              aria-label={`Expandir ${category.name}`}
            >
              <ChevronDownIcon
                className={cn(
                  "size-4.5 group-data-open/category:rotate-180",
                  COLLAPSIBLE_CHEVRON_MOTION_CLASS
                )}
              />
            </CollapsibleTrigger>
            <CategoryDragHandle
              onPointerDown={(event) => controls.start(event)}
            />
          </>
        )}
        <CollapsibleContent>
          <Reorder.Group
            axis="y"
            values={childIds}
            onReorder={(next) => onReorderChildren(category.id, next)}
            className="mt-2 flex flex-col gap-2 pl-7"
          >
            {orderedChildren.map((child) => (
              <CategoryChildRow
                key={child.id}
                category={child}
                parentColor={category.color}
                onEdit={onEdit}
                optionsFor={optionsFor}
              />
            ))}
          </Reorder.Group>
        </CollapsibleContent>
      </Collapsible>
    )

  return (
    <Reorder.Item
      value={category.id}
      dragListener={false}
      dragControls={controls}
      className="list-none"
    >
      {body}
    </Reorder.Item>
  )
}
