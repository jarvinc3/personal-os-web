"use client"

import { CheckIcon, PlusIcon, TagsIcon } from "lucide-react"

import {
  Item,
  ItemActions,
  ItemContent,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { cn, PRESSABLE_CLASS } from "@/src/shared/lib/utils"

type CategoryPickerQuickRowsProps = {
  typedName: string
  canCreate: boolean
  onCreate: () => void
  showNone: boolean
  noneLabel: string
  search: string
  searching: boolean
  isMultiple: boolean
  hasSelection: boolean
  onSelectNone: () => void
}

export function CategoryPickerQuickRows({
  typedName,
  canCreate,
  onCreate,
  showNone,
  noneLabel,
  search,
  searching,
  isMultiple,
  hasSelection,
  onSelectNone,
}: CategoryPickerQuickRowsProps) {
  return (
    <>
      {canCreate ? (
        <Item
          render={<button type="button" onClick={onCreate} />}
          className={cn(
            "gap-3 border-dashed bg-card px-3 py-3",
            PRESSABLE_CLASS
          )}
        >
          <ItemMedia className="text-muted-foreground">
            <PlusIcon className="size-5" aria-hidden />
          </ItemMedia>
          <ItemContent className="min-w-0">
            <ItemTitle className="w-full">Crear «{typedName}»</ItemTitle>
          </ItemContent>
        </Item>
      ) : null}

      {showNone ? (
        <Item
          key={search}
          render={<button type="button" onClick={onSelectNone} />}
          className={cn(
            "gap-3 border-border bg-card px-3 py-3",
            PRESSABLE_CLASS,
            searching && "animate-search-flash"
          )}
        >
          <ItemMedia variant="icon" className="text-muted-foreground">
            <TagsIcon aria-hidden />
          </ItemMedia>
          <ItemContent className="min-w-0">
            <ItemTitle className="w-full">{noneLabel}</ItemTitle>
          </ItemContent>
          {isMultiple && !hasSelection ? (
            <ItemActions>
              <CheckIcon className="size-4 text-primary" aria-hidden />
            </ItemActions>
          ) : null}
        </Item>
      ) : null}
    </>
  )
}
