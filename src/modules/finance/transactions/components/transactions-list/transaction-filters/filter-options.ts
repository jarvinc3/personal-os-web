import {
  FINANCE_TRANSACTION_STATUSES,
  FINANCE_TRANSACTION_STATUS_LABEL,
  FINANCE_TRANSACTION_TYPES,
  FINANCE_TRANSACTION_TYPE_LABEL,
  type FinanceAccount,
  type FinanceCard,
  type FinanceCategory,
  type FinanceMerchant,
} from "@/src/modules/finance/shared/types/entities.types"
import {
  TRANSACTION_FILTER_ALL,
  accountInstrumentValue,
  cardInstrumentValue,
  type TransactionFilterDraft,
} from "@/src/modules/finance/shared/lib/ledger/transactions/transaction-filters"

export type FilterOption<Value extends string = string> = {
  value: Value
  label: string
}

export const TYPE_OPTIONS: readonly FilterOption<
  TransactionFilterDraft["type"]
>[] = [
  { value: TRANSACTION_FILTER_ALL, label: "Todos los tipos" },
  ...FINANCE_TRANSACTION_TYPES.map((type) => ({
    value: type,
    label: FINANCE_TRANSACTION_TYPE_LABEL[type],
  })),
]

export const STATUS_OPTIONS: readonly FilterOption<
  TransactionFilterDraft["status"]
>[] = [
  { value: TRANSACTION_FILTER_ALL, label: "Todos los estados" },
  ...FINANCE_TRANSACTION_STATUSES.map((status) => ({
    value: status,
    label: FINANCE_TRANSACTION_STATUS_LABEL[status],
  })),
]

export function categoryFilterOptions(
  categories: readonly FinanceCategory[]
): readonly FilterOption[] {
  return [
    { value: TRANSACTION_FILTER_ALL, label: "Todas las categorías" },
    ...categories.map((category) => ({
      value: category.id,
      label: category.name,
    })),
  ]
}

export function instrumentFilterOptions(
  accounts: readonly FinanceAccount[],
  cards: readonly FinanceCard[]
): readonly FilterOption[] {
  return [
    { value: TRANSACTION_FILTER_ALL, label: "Todas las cuentas y tarjetas" },
    ...accounts.map((account) => ({
      value: accountInstrumentValue(account.id),
      label: account.name,
    })),
    ...cards.map((card) => ({
      value: cardInstrumentValue(card.id),
      label: card.name,
    })),
  ]
}

export function merchantFilterOptions(
  merchants: readonly FinanceMerchant[],
  selectedId: string
): readonly FilterOption[] {
  const options: FilterOption[] = [
    { value: TRANSACTION_FILTER_ALL, label: "Todos los comercios" },
    ...merchants.map((merchant) => ({
      value: merchant.id,
      label: merchant.name,
    })),
  ]
  if (
    selectedId !== TRANSACTION_FILTER_ALL &&
    !options.some((option) => option.value === selectedId)
  ) {
    return [...options, { value: selectedId, label: "Comercio seleccionado" }]
  }
  return options
}
