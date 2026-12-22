"use client"

import { CheckIcon } from "lucide-react"
import type { ReactNode } from "react"

import { CategoryPickerQuickRows } from "@/src/modules/finance/shared/components/pickers/category-picker-quick-rows"
import { CategoryPickerResults } from "@/src/modules/finance/shared/components/pickers/category-picker-results"
import { CategoryPickerSearch } from "@/src/modules/finance/shared/components/pickers/category-picker-search"
import { PickerCancelFooter } from "@/src/modules/finance/shared/components/pickers/picker-cancel-footer"
import { CATALOG_NONE } from "@/src/modules/finance/shared/constants/catalog"
import { toggleCategorySelection } from "@/src/modules/finance/shared/lib/catalog/category-selection"
import {
  filterCategoriesByType,
  groupCategoriesByParent,
  searchCategoryGroups,
  sortCategoriesNewestFirst,
} from "@/src/modules/finance/shared/lib/catalog/category-tree"
import type {
  FinanceCategory,
  FinanceCategoryType,
} from "@/src/modules/finance/shared/types/entities.types"
import { foldSearchText } from "@/src/shared/lib/format/search-text"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { Drawer, DrawerContent } from "@/src/shared/components/ui/drawer"
import { useEffect, useMemo, useState } from "react"

const DEFAULT_NONE_LABEL = "Sin categoría"
const NO_EXCLUDED_IDS: string[] = []

type CategoryPickerSheetBaseProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  categories: FinanceCategory[]
  /** Si no se indica, lista categorías de gasto e ingreso. */
  categoryType?: FinanceCategoryType
  /** Lists only root categories. Used to pick a parent category. */
  onlyParents?: boolean
  /** Hides these ids. Used to exclude the category being edited. */
  excludeIds?: string[]
  noneLabel?: string
  /** Encabezado del picker; por defecto, «Elegir categoría». */
  title?: string
  description?: ReactNode
  /** Creates the typed category; the caller selects it and closes the sheet. */
  onCreate?: (name: string) => void | Promise<void>
}

type CategoryPickerSheetSingleProps = CategoryPickerSheetBaseProps & {
  multiple?: false
  value?: string
  onSelect: (categoryId: string) => void
}

type CategoryPickerSheetMultipleProps = CategoryPickerSheetBaseProps & {
  multiple: true
  value: string[]
  onChange: (categoryIds: string[]) => void
}

export type CategoryPickerSheetProps =
  CategoryPickerSheetSingleProps | CategoryPickerSheetMultipleProps

function categoriesForType(
  categories: FinanceCategory[],
  categoryType: FinanceCategoryType | undefined
): FinanceCategory[] {
  return categoryType
    ? filterCategoriesByType(categories, categoryType)
    : categories
}

// A picker can be replaced by another sheet without a close callback,
// so reset on the open flag instead of the close handler.
export function CategoryPickerSheet(props: CategoryPickerSheetProps) {
  const {
    open,
    onOpenChange,
    categories,
    categoryType,
    onlyParents = false,
    excludeIds = NO_EXCLUDED_IDS,
    noneLabel = DEFAULT_NONE_LABEL,
    title = "Elegir categoría",
    description,
    onCreate,
  } = props
  const [search, setSearch] = useState("")
  const [manualOpen, setManualOpen] = useState<Record<string, boolean>>({})
  const typedCategories = useMemo(
    () => categoriesForType(categories, categoryType),
    [categories, categoryType]
  )
  const groups = useMemo(() => {
    const excluded = new Set(excludeIds)
    const typed = typedCategories.filter((item) => !excluded.has(item.id))
    const pool = onlyParents
      ? typed.filter((item) => item.parentId == null)
      : typed
    return groupCategoriesByParent(sortCategoriesNewestFirst(pool))
  }, [typedCategories, onlyParents, excludeIds])
  const hits = useMemo(
    () => searchCategoryGroups(groups, search),
    [groups, search]
  )
  const searching = foldSearchText(search).length > 0
  const typedName = search.trim()
  const exactMatch =
    typedName.length > 0 &&
    typedCategories.some(
      (item) => foldSearchText(item.name) === foldSearchText(typedName)
    )
  const canCreate = Boolean(onCreate) && typedName.length > 0 && !exactMatch
  const showNone =
    !searching || foldSearchText(noneLabel).includes(foldSearchText(search))
  const selectedIds = props.multiple ? props.value : []
  const selected = new Set(selectedIds)

  useEffect(() => {
    if (!open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSearch("")
      setManualOpen({})
    }
  }, [open])

  function select(categoryId: string) {
    if (props.multiple) {
      props.onChange(toggleCategorySelection(props.value, categoryId))
      return
    }
    props.onSelect(categoryId)
    onOpenChange(false)
  }

  function createFromSearch() {
    if (!onCreate) {
      return
    }
    void onCreate(typedName)
  }

  function renderTrailing(categoryId: string, expand?: ReactNode) {
    if (!props.multiple || !selected.has(categoryId)) {
      return expand
    }
    return (
      <>
        <CheckIcon className="size-4 text-primary" aria-hidden />
        {expand}
      </>
    )
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader title={title} description={description} />
        <SheetBody>
          <CategoryPickerSearch search={search} onSearchChange={setSearch} />

          <CategoryPickerQuickRows
            typedName={typedName}
            canCreate={canCreate}
            onCreate={createFromSearch}
            showNone={showNone}
            noneLabel={noneLabel}
            search={search}
            searching={searching}
            isMultiple={Boolean(props.multiple)}
            hasSelection={selectedIds.length > 0}
            onSelectNone={() => select(CATALOG_NONE)}
          />

          <CategoryPickerResults
            hits={hits}
            hasGroups={groups.length > 0}
            hasNoneRow={showNone}
            search={search}
            searching={searching}
            manualOpen={manualOpen}
            onToggleManual={(categoryId, next) =>
              setManualOpen((current) => ({ ...current, [categoryId]: next }))
            }
            renderTrailing={renderTrailing}
            onSelect={select}
          />
        </SheetBody>
        <PickerCancelFooter onCancel={() => onOpenChange(false)} />
      </DrawerContent>
    </Drawer>
  )
}
