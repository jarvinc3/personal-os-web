"use client"

import { CheckIcon } from "lucide-react"
import type { ReactNode } from "react"

import { CategoryPickerQuickRows } from "@/src/modules/finance/shared/components/pickers/category-picker-quick-rows"
import { CategoryPickerResults } from "@/src/modules/finance/shared/components/pickers/category-picker-results"
import { CategoryPickerSearch } from "@/src/modules/finance/shared/components/pickers/category-picker-search"
import { PickerCancelFooter } from "@/src/modules/finance/shared/components/pickers/picker-cancel-footer"
import {
  PickerKindTabs,
  type PickerKindTabOption,
} from "@/src/modules/finance/shared/components/pickers/shared/picker-kind-tabs"
import { useCategoryPickerSheetState } from "@/src/modules/finance/shared/components/pickers/shared/use-category-picker-sheet-state"
import { CATALOG_NONE } from "@/src/modules/finance/shared/constants/catalog"
import { toggleCategorySelection } from "@/src/modules/finance/shared/lib/catalog/category-selection"
import {
  FINANCE_CATEGORY_TYPES,
  FINANCE_CATEGORY_TYPE_LABEL,
} from "@/src/modules/finance/shared/types/entities.types"
import type {
  FinanceCategory,
  FinanceCategoryType,
} from "@/src/modules/finance/shared/types/entities.types"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { Drawer, DrawerContent } from "@/src/shared/components/ui/drawer"

const DEFAULT_NONE_LABEL = "Sin categoría"
const NO_EXCLUDED_IDS: string[] = []
const CATEGORY_TYPE_TABS: readonly PickerKindTabOption<FinanceCategoryType>[] =
  FINANCE_CATEGORY_TYPES.map((value) => ({
    value,
    label: FINANCE_CATEGORY_TYPE_LABEL[value],
  }))

type CategoryPickerSheetBaseProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  categories: FinanceCategory[]
  /** Restringe a un tipo sin tabs; si falta, el picker muestra Gasto/Ingreso. */
  categoryType?: FinanceCategoryType
  /** Pestaña inicial cuando no hay `categoryType` fijo. */
  initialCategoryType?: FinanceCategoryType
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

function categoryPickerTrailing({
  multiple,
  selected,
  categoryId,
  expand,
}: {
  multiple: boolean
  selected: ReadonlySet<string>
  categoryId: string
  expand?: ReactNode
}): ReactNode {
  if (!multiple || !selected.has(categoryId)) {
    return expand
  }
  return (
    <>
      <CheckIcon className="size-4 text-primary" aria-hidden />
      {expand}
    </>
  )
}

// A picker can be replaced by another sheet without a close callback,
// so reset on the open flag instead of the close handler.
export function CategoryPickerSheet(props: CategoryPickerSheetProps) {
  const {
    open,
    onOpenChange,
    categories,
    categoryType,
    initialCategoryType,
    onlyParents = false,
    excludeIds = NO_EXCLUDED_IDS,
    noneLabel = DEFAULT_NONE_LABEL,
    title = "Elegir categoría",
    description,
    onCreate,
  } = props
  const state = useCategoryPickerSheetState({
    open,
    categories,
    categoryType,
    initialCategoryType,
    onlyParents,
    excludeIds,
    noneLabel,
    value: props.value,
    multiple: Boolean(props.multiple),
    onCreate,
  })
  const selectedIds = state.selectedIds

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
    void onCreate(state.typedName)
  }

  const renderTrailing = (categoryId: string, expand?: ReactNode) =>
    categoryPickerTrailing({
      multiple: Boolean(props.multiple),
      selected: state.selected,
      categoryId,
      expand,
    })

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader title={title} description={description} />
        <SheetBody>
          {state.showTypeTabs ? (
            <PickerKindTabs
              value={state.resolvedType}
              options={CATEGORY_TYPE_TABS}
              ariaLabel="Tipo de categoría"
              onChange={state.changeType}
            />
          ) : null}
          <CategoryPickerSearch
            search={state.search}
            onSearchChange={state.setSearch}
          />
          <CategoryPickerQuickRows
            typedName={state.typedName}
            canCreate={state.canCreate}
            onCreate={createFromSearch}
            showNone={state.showNone}
            noneLabel={noneLabel}
            search={state.search}
            searching={state.searching}
            isMultiple={Boolean(props.multiple)}
            hasSelection={selectedIds.length > 0}
            onSelectNone={() => select(CATALOG_NONE)}
          />
          <CategoryPickerResults
            hits={state.hits}
            hasGroups={state.groups.length > 0}
            hasNoneRow={state.showNone}
            search={state.search}
            searching={state.searching}
            manualOpen={state.manualOpen}
            onToggleManual={(categoryId, next) =>
              state.setManualOpen((current) => ({
                ...current,
                [categoryId]: next,
              }))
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
