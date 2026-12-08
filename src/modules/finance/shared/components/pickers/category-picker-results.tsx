"use client"

import { ChevronDownIcon } from "lucide-react"
import type { ReactNode } from "react"

import { CategoryCard } from "@/src/modules/finance/shared/components/category-card"
import type { CategorySearchHit } from "@/src/modules/finance/shared/lib/catalog/category-tree"
import type { FinanceCategory } from "@/src/modules/finance/shared/types/entities.types"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/src/shared/components/ui/collapsible"
import {
  EMPTY_COMPACT_CLASS_NAME,
  Empty,
  EmptyHeader,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { ItemGroup } from "@/src/shared/components/ui/item"

type CategoryPickerResultsProps = {
  hits: CategorySearchHit<FinanceCategory>[]
  hasGroups: boolean
  hasNoneRow: boolean
  search: string
  searching: boolean
  manualOpen: Record<string, boolean>
  onToggleManual: (categoryId: string, next: boolean) => void
  renderTrailing: (categoryId: string, expand?: ReactNode) => ReactNode
  onSelect: (categoryId: string) => void
}

export function CategoryPickerResults({
  hits,
  hasGroups,
  hasNoneRow,
  search,
  searching,
  manualOpen,
  onToggleManual,
  renderTrailing,
  onSelect,
}: CategoryPickerResultsProps) {
  if (!hasGroups) {
    return (
      <Empty className={EMPTY_COMPACT_CLASS_NAME}>
        <EmptyHeader>
          <EmptyTitle>No hay categorías de este tipo</EmptyTitle>
        </EmptyHeader>
      </Empty>
    )
  }

  if (hits.length === 0 && !hasNoneRow) {
    return (
      <Empty className={EMPTY_COMPACT_CLASS_NAME}>
        <EmptyHeader>
          <EmptyTitle>Ninguna categoría coincide</EmptyTitle>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <ItemGroup className="gap-2">
      {hits.map((hit) => {
        const parent = hit.category
        const flash = hit.parentMatches ? "animate-search-flash" : undefined
        if (hit.children.length === 0) {
          return (
            <CategoryCard
              key={`${parent.id}:${search}`}
              name={parent.name}
              icon={parent.icon}
              color={parent.color}
              isSystem={parent.isSystem}
              onPress={() => onSelect(parent.id)}
              className={flash}
              trailing={renderTrailing(parent.id)}
            />
          )
        }
        const open = searching
          ? hit.open || Boolean(manualOpen[parent.id])
          : Boolean(manualOpen[parent.id])
        return (
          <Collapsible
            key={parent.id}
            className="group/category"
            open={open}
            onOpenChange={(next) => onToggleManual(parent.id, next)}
          >
            <CategoryCard
              key={`${parent.id}:${search}`}
              name={parent.name}
              icon={parent.icon}
              color={parent.color}
              isSystem={parent.isSystem}
              onPress={() => onSelect(parent.id)}
              className={flash}
              trailing={renderTrailing(
                parent.id,
                <CollapsibleTrigger
                  type="button"
                  className="flex size-8 shrink-0 items-center justify-center text-muted-foreground"
                  aria-label={`Expandir ${parent.name}`}
                >
                  <ChevronDownIcon className="size-4 transition-transform group-data-open/category:rotate-180" />
                </CollapsibleTrigger>
              )}
            />
            <CollapsibleContent className="mt-2 flex flex-col gap-2 pl-7">
              {hit.children.map((child) => {
                const childHit = hit.matchingChildren.some(
                  (match) => match.id === child.id
                )
                return (
                  <CategoryCard
                    key={`${child.id}:${search}`}
                    name={child.name}
                    icon={child.icon}
                    color={child.color ?? parent.color}
                    isSystem={child.isSystem}
                    onPress={() => onSelect(child.id)}
                    className={childHit ? "animate-search-flash" : undefined}
                    trailing={renderTrailing(child.id)}
                  />
                )
              })}
            </CollapsibleContent>
          </Collapsible>
        )
      })}
    </ItemGroup>
  )
}
