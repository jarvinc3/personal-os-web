"use client"

import { XIcon } from "lucide-react"

import { BudgetSheetLimitFields } from "@/src/modules/finance/budgets/components/budget-sheet-limit-fields"
import { BudgetSheetOptionsFields } from "@/src/modules/finance/budgets/components/budget-sheet-options-fields"
import { BudgetSheetPeriodFields } from "@/src/modules/finance/budgets/components/budget-sheet-period-fields"
import { useBudgetSheetController } from "@/src/modules/finance/budgets/hooks/use-budget-sheet-controller"
import { useBudgetSheetSubmit } from "@/src/modules/finance/budgets/hooks/use-budget-sheet-submit"
import { removeCategoryId } from "@/src/modules/finance/shared/lib/catalog/category-selection"
import { CategoryPickerSheet } from "@/src/modules/finance/shared/components/pickers/category-picker-sheet"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { SheetHelpAction } from "@/src/modules/help"
import type {
  FinanceBudget,
  FinanceCategory,
} from "@/src/modules/finance/shared/types/entities.types"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { Button } from "@/src/shared/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"
import { Spinner } from "@/src/shared/components/ui/spinner"

export function BudgetSheet({
  open,
  onOpenChange,
  budget,
  categories,
  pending = false,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  budget: FinanceBudget | null
  categories: FinanceCategory[]
  pending?: boolean
}) {
  const isEdit = Boolean(budget)
  const sheet = useBudgetSheetController({
    open,
    onOpenChange,
    budget,
    categories,
  })
  const { onSubmit, addBudgetCategory, isPending } = useBudgetSheetSubmit({
    budget,
    onOpenChange,
    handleSubmit: sheet.handleSubmit,
    categoryIds: sheet.categoryIds,
    setValue: sheet.setValue,
    closeCategoryPicker: sheet.closeCategoryPicker,
  })

  return (
    <>
      <Drawer open={open} onOpenChange={sheet.requestOpenChange}>
        <DrawerContent>
          <SheetHeader
            title={isEdit ? "Editar presupuesto" : "Nuevo presupuesto"}
            description={
              sheet.hasCategories
                ? "El tope es por categorías y periodo. El gasto se calcula con los movimientos."
                : "Crea la categoría desde el selector de categorías."
            }
            pending={pending}
            actions={<SheetHelpAction sheetKey={FINANCE_SHEET_KEYS.budget} />}
          />
          <SheetBody pending={pending}>
            <BudgetSheetLimitFields
              control={sheet.control}
              errors={sheet.errors}
              trigger={sheet.trigger}
              categoryIds={sheet.categoryIds}
              selectedCategories={sheet.selectedCategories}
              baseCurrency={sheet.baseCurrency}
              averageMonthlySpend={sheet.averageMonthlySpend}
              display={sheet.display}
              onPickCategory={() => sheet.openPicker("category")}
              onRemoveCategory={(categoryId) =>
                sheet.setValue(
                  "categoryIds",
                  removeCategoryId(sheet.categoryIds, categoryId),
                  { shouldValidate: true }
                )
              }
              onUseSuggestedAmount={(amount) =>
                sheet.setValue("amountLimit", String(Math.round(amount)), {
                  shouldValidate: true,
                })
              }
            />
            <BudgetSheetPeriodFields
              control={sheet.control}
              errors={sheet.errors}
              isCustom={sheet.isCustom}
              periodStart={sheet.periodStart}
              periodEnd={sheet.periodEnd}
              display={sheet.display}
            />
            <BudgetSheetOptionsFields
              control={sheet.control}
              includeChildrenId={sheet.includeChildrenId}
              recurringId={sheet.recurringId}
            />
          </SheetBody>
          <BudgetSheetFooter
            pending={pending}
            isPending={isPending}
            canSave={sheet.categoryIds.length > 0}
            onCancel={() => sheet.requestOpenChange(false)}
            onSubmit={onSubmit}
          />
        </DrawerContent>
        <CategoryPickerSheet
          open={sheet.picker === "category"}
          onOpenChange={sheet.closeCategoryPicker}
          categories={categories}
          categoryType="EXPENSE"
          multiple
          value={sheet.categoryIds}
          onChange={(next) =>
            sheet.setValue("categoryIds", next, { shouldValidate: true })
          }
          onCreate={addBudgetCategory}
        />
      </Drawer>

      {sheet.discardChangesDialog}
    </>
  )
}

function BudgetSheetFooter({
  pending,
  isPending,
  canSave,
  onCancel,
  onSubmit,
}: {
  pending: boolean
  isPending: boolean
  canSave: boolean
  onCancel: () => void
  onSubmit: () => void
}) {
  if (pending) {
    return null
  }
  return (
    <DrawerFooter className={SHEET_FOOTER_CLASS}>
      <Button
        type="button"
        variant="outline"
        className="flex-1"
        onClick={onCancel}
      >
        <XIcon className="size-4 shrink-0" aria-hidden="true" />
        Cancelar
      </Button>
      <Button
        type="button"
        disabled={isPending || !canSave}
        className="flex-1"
        onClick={onSubmit}
      >
        {isPending ? <Spinner data-icon="inline-start" /> : null}
        Guardar
      </Button>
    </DrawerFooter>
  )
}
