"use client"

import {
  ACCOUNT_DELETE_DESCRIPTION,
  AccountRowSheets,
} from "@/src/modules/finance/accounts"
import { CategorySheet } from "@/src/modules/finance/catalog"
import { INSTITUTION_DELETE_DESCRIPTION } from "@/src/modules/finance/institutions"
import { MerchantEditSheet } from "@/src/modules/finance/merchants"
import type { ProductsRowActionsState } from "@/src/modules/finance/products/hooks/use-products-row-actions"
import type { useProductsSheets } from "@/src/modules/finance/products/hooks/use-products-sheets"
import { RecordRemovalDialogs } from "@/src/modules/finance/shared/components/record-removal-dialogs"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceCategory } from "@/src/modules/finance/shared/types/entities.types"

type ProductsOverlaysProps = {
  rowActions: ProductsRowActionsState
  sheets: ReturnType<typeof useProductsSheets>
  categories: FinanceCategory[]
  money: FinanceMoneyDisplay
  baseCurrency: string
}

export function ProductsOverlays({
  rowActions,
  sheets,
  categories,
  money,
  baseCurrency,
}: ProductsOverlaysProps) {
  return (
    <>
      <MerchantEditSheet
        mode="create"
        open={sheets.merchant.open}
        onOpenChange={sheets.merchant.setOpen}
        merchant={null}
      />
      <CategorySheet
        open={sheets.category.open}
        onOpenChange={sheets.category.setOpen}
        pending={sheets.category.isLoading}
        category={sheets.category.editing}
        categories={categories}
      />
      <AccountRowSheets
        sheets={rowActions.accountSheets}
        institutions={rowActions.institutions}
        money={money}
        baseCurrency={baseCurrency}
        cash={rowActions.cash}
      />
      <RecordRemovalDialogs
        {...rowActions.institutionDialogs}
        deleteDescription={INSTITUTION_DELETE_DESCRIPTION}
      />
      <RecordRemovalDialogs
        {...rowActions.accountDialogs}
        deleteDescription={ACCOUNT_DELETE_DESCRIPTION}
      />
    </>
  )
}
