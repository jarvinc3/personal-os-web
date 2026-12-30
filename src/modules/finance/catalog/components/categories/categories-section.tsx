"use client"

import { CategorySheet } from "@/src/modules/finance/catalog/components/category-sheet"
import { CategoriesList } from "@/src/modules/finance/catalog/components/categories/categories-list"
import { CategoriesTypeTabs } from "@/src/modules/finance/catalog/components/categories/categories-type-tabs"
import { useCategoriesList } from "@/src/modules/finance/catalog/hooks/use-categories-list"
import { RecordRemovalDialogs } from "@/src/modules/finance/shared/components/record-removal-dialogs"
import { Fab } from "@/src/shared/components/fab/fab"

const CATEGORY_DELETE_DESCRIPTION =
  "Los movimientos que la usan quedan sin categoría y pierde su seguimiento en presupuestos e informes."

type CategoriesSectionProps = {
  enabled: boolean
  /** When true, tapping a category opens the edit sheet. */
  editable?: boolean
}

export function FinanceCategoriesSection({
  enabled,
  editable,
}: CategoriesSectionProps) {
  const list = useCategoriesList(enabled)

  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col gap-3">
        <CategoriesTypeTabs tabsBehavior={list.tabsBehavior}>
          <CategoriesList list={list} editable={Boolean(editable)} />
        </CategoriesTypeTabs>
      </div>

      <Fab
        label="Crear categoría"
        disabled={!enabled}
        onClick={() => list.sheet.setOpen(true, null)}
      />

      <CategorySheet
        open={list.sheet.open}
        onOpenChange={list.sheet.setOpen}
        pending={Boolean(list.sheet.sheetId) && !list.sheet.editing}
        category={list.sheet.editing}
        categories={list.categories}
        defaultType={list.listType}
      />

      <RecordRemovalDialogs
        name={list.deleteName}
        deleteDescription={CATEGORY_DELETE_DESCRIPTION}
        deleteDialog={list.deleteDialog}
        permanentDeleteDialog={list.permanentDeleteDialog}
      />
    </>
  )
}
