"use client"

import { TagsIcon } from "lucide-react"
import { Reorder } from "framer-motion"

import { CategoryGroupBlock } from "@/src/modules/finance/catalog/components/categories/category-group-block"
import type { useCategoriesList } from "@/src/modules/finance/catalog/hooks/use-categories-list"
import { AsyncRegion } from "@/src/modules/finance/shared/components/layout/async-region"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { Skeleton } from "@/src/shared/components/ui/skeleton"

type CategoriesListProps = {
  list: ReturnType<typeof useCategoriesList>
  editable: boolean
}

export function CategoriesList({ list, editable }: CategoriesListProps) {
  const { query, errorMessage, groups, rootIds, orderIds, unlinkingId } = list

  return (
    <div>
      {errorMessage ? (
        <ErrorState
          message={errorMessage}
          onRetry={() => void query.refetch()}
          isRetrying={query.isFetching}
        />
      ) : null}
      <AsyncRegion
        pending={query.isPending}
        pendingFallback={
          <div className="flex flex-col gap-2 px-3 py-2" aria-hidden>
            {Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={index} className="h-12 w-full rounded-xl" />
            ))}
          </div>
        }
        empty={groups.length === 0}
        emptyFallback={
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <TagsIcon />
              </EmptyMedia>
              <EmptyTitle>No hay categorías</EmptyTitle>
              <EmptyDescription>Crea una con el botón de más.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        }
      >
        <Reorder.Group
          axis="y"
          values={rootIds}
          onReorder={list.moveRoots}
          className="flex flex-col gap-2"
        >
          {groups.map((group) => (
            <CategoryGroupBlock
              key={group.category.id}
              group={group}
              orderIds={orderIds}
              onReorderChildren={(_parentId, next) =>
                list.moveChildren(group.children, next)
              }
              onEdit={editable ? list.onEdit : undefined}
              onUnlink={
                editable
                  ? (category) => void list.onUnlink(category)
                  : undefined
              }
              unlinkingId={unlinkingId ?? undefined}
            />
          ))}
        </Reorder.Group>
      </AsyncRegion>
    </div>
  )
}
