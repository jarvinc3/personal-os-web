"use client"

import { DestinationPickerSheet } from "@/src/modules/finance/shared/components/pickers/destination-picker-sheet"
import { CategoryPickerSheet } from "@/src/modules/finance/shared/components/pickers/category-picker-sheet"
import { CATALOG_NONE } from "@/src/modules/finance/shared/constants/catalog"
import {
  TRANSACTION_FILTER_ALL,
  type TransactionFilterDraft,
} from "@/src/modules/finance/shared/lib/ledger/transactions/transaction-filters"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceCard,
  FinanceCategory,
  FinanceInstitution,
  FinanceMerchant,
  FinanceCategoryType,
  FinanceMerchantKind,
} from "@/src/modules/finance/shared/types/entities.types"
import { MerchantPickerSheet } from "@/src/modules/finance/transactions/components/transaction-form/merchant-picker-sheet"

export type TransactionFilterPicker = "category" | "merchant" | "destination"

/** DestinationPickerSheet entrega "" al elegir la fila sin cuenta ni tarjeta. */
const NO_DESTINATION = ""

function noneMerchantLabel(kind: FinanceMerchantKind | undefined): string {
  if (kind === "MERCHANT") {
    return "Todos los comercios"
  }
  if (kind === "ORIGIN") {
    return "Todos los orígenes"
  }
  return "Todos los comercios y orígenes"
}

type TransactionFilterEntityPickersProps = {
  picker: TransactionFilterPicker | "none"
  closeHandlerFor: (
    picker: TransactionFilterPicker
  ) => (isOpen: boolean) => void
  draft: TransactionFilterDraft
  categoryType?: FinanceCategoryType
  merchantKind?: FinanceMerchantKind
  categories: readonly FinanceCategory[]
  accounts: readonly FinanceAccount[]
  cards: readonly FinanceCard[]
  institutions: readonly FinanceInstitution[]
  display: FinanceMoneyDisplay
  onPatch: (patch: Partial<TransactionFilterDraft>) => void
  onSelectMerchant: (merchant: FinanceMerchant) => void
  onSelectNoneMerchant: () => void
}

export function TransactionFilterEntityPickers({
  picker,
  closeHandlerFor,
  draft,
  categoryType,
  merchantKind,
  categories,
  accounts,
  cards,
  institutions,
  display,
  onPatch,
  onSelectMerchant,
  onSelectNoneMerchant,
}: TransactionFilterEntityPickersProps) {
  return (
    <>
      <CategoryPickerSheet
        open={picker === "category"}
        onOpenChange={closeHandlerFor("category")}
        categories={[...categories]}
        categoryType={categoryType}
        noneLabel="Todas las categorías"
        value={
          draft.categoryId === TRANSACTION_FILTER_ALL
            ? undefined
            : draft.categoryId
        }
        onSelect={(categoryId) =>
          onPatch({
            categoryId:
              categoryId === CATALOG_NONE ? TRANSACTION_FILTER_ALL : categoryId,
          })
        }
      />
      <MerchantPickerSheet
        open={picker === "merchant"}
        onOpenChange={closeHandlerFor("merchant")}
        kind={merchantKind}
        display={display}
        selectedId={
          draft.merchantId === TRANSACTION_FILTER_ALL ? null : draft.merchantId
        }
        none={{
          label: noneMerchantLabel(merchantKind),
          onSelect: onSelectNoneMerchant,
        }}
        onSelect={onSelectMerchant}
      />
      <DestinationPickerSheet
        open={picker === "destination"}
        onOpenChange={closeHandlerFor("destination")}
        institutions={[...institutions]}
        accounts={[...accounts]}
        cards={[...cards]}
        display={display}
        noneLabel="Todas las cuentas y tarjetas"
        onSelect={(destination) =>
          onPatch({
            instrument:
              destination === NO_DESTINATION
                ? TRANSACTION_FILTER_ALL
                : destination,
          })
        }
      />
    </>
  )
}
