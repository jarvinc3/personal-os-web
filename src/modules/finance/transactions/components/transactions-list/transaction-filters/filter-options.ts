import {
  ArrowLeftRightIcon,
  BanIcon,
  CircleCheckIcon,
  CircleXIcon,
  ClockIcon,
  CreditCardIcon,
  ListFilterIcon,
  RotateCcwIcon,
  ScaleIcon,
  TrendingDownIcon,
  TrendingUpIcon,
  type LucideIcon,
} from "lucide-react"

import {
  FINANCE_TRANSACTION_STATUSES,
  FINANCE_TRANSACTION_STATUS_LABEL,
  FINANCE_TRANSACTION_TYPES,
  FINANCE_TRANSACTION_TYPE_LABEL,
  type FinanceTransactionStatus,
  type FinanceTransactionType,
} from "@/src/modules/finance/shared/types/entities.types"
import {
  TRANSACTION_FILTER_ALL,
  type TransactionFilterDraft,
} from "@/src/modules/finance/shared/lib/ledger/transactions/transaction-filters"

export type FilterOption<Value extends string = string> = {
  value: Value
  label: string
  icon: LucideIcon
}

const TYPE_ICONS: Record<FinanceTransactionType, LucideIcon> = {
  DEBIT: TrendingDownIcon,
  CREDIT: TrendingUpIcon,
  TRANSFER: ArrowLeftRightIcon,
  ADJUSTMENT: ScaleIcon,
  CARD_PAYMENT: CreditCardIcon,
}

const STATUS_ICONS: Record<FinanceTransactionStatus, LucideIcon> = {
  PENDING: ClockIcon,
  CONFIRMED: CircleCheckIcon,
  DECLINED: CircleXIcon,
  CANCELLED: BanIcon,
  REVERSED: RotateCcwIcon,
}

export const TYPE_OPTIONS: readonly FilterOption<
  TransactionFilterDraft["type"]
>[] = [
  {
    value: TRANSACTION_FILTER_ALL,
    label: "Todos los tipos",
    icon: ListFilterIcon,
  },
  ...FINANCE_TRANSACTION_TYPES.map((type) => ({
    value: type,
    label: FINANCE_TRANSACTION_TYPE_LABEL[type],
    icon: TYPE_ICONS[type],
  })),
]

export const STATUS_OPTIONS: readonly FilterOption<
  TransactionFilterDraft["status"]
>[] = [
  {
    value: TRANSACTION_FILTER_ALL,
    label: "Todos los estados",
    icon: ListFilterIcon,
  },
  ...FINANCE_TRANSACTION_STATUSES.map((status) => ({
    value: status,
    label: FINANCE_TRANSACTION_STATUS_LABEL[status],
    icon: STATUS_ICONS[status],
  })),
]
