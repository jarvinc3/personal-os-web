import {
  FINANCE_TRANSACTION_STATUSES,
  FINANCE_TRANSACTION_TYPES,
  type FinanceTransactionStatus,
  type FinanceTransactionType,
} from "@/src/modules/finance/shared/types/entities.types"

import {
  FINANCE_TX_FILTER_ALL,
  TRANSACTION_QUERY_FILTER_KEYS,
  type TimelineTransactionFilters,
} from "./transactions-query-params.ts"

export const TRANSACTION_FILTER_ALL = FINANCE_TX_FILTER_ALL

export type TransactionFilterDraft = {
  type: typeof TRANSACTION_FILTER_ALL | FinanceTransactionType
  status: typeof TRANSACTION_FILTER_ALL | FinanceTransactionStatus
  categoryId: string
  /** `account:<id>`, `card:<id>` or the all sentinel. */
  instrument: string
  merchantId: string
  amountMin: string
  amountMax: string
}

export const EMPTY_TRANSACTION_FILTER_DRAFT: TransactionFilterDraft = {
  type: TRANSACTION_FILTER_ALL,
  status: TRANSACTION_FILTER_ALL,
  categoryId: TRANSACTION_FILTER_ALL,
  instrument: TRANSACTION_FILTER_ALL,
  merchantId: TRANSACTION_FILTER_ALL,
  amountMin: "",
  amountMax: "",
}

const ACCOUNT_PREFIX = "account:"
const CARD_PREFIX = "card:"

export function accountInstrumentValue(accountId: string): string {
  return `${ACCOUNT_PREFIX}${accountId}`
}

export function cardInstrumentValue(cardId: string): string {
  return `${CARD_PREFIX}${cardId}`
}

function cleanFilterValue(value: string | undefined): string | undefined {
  const trimmed = value?.trim()
  if (!trimmed || trimmed === TRANSACTION_FILTER_ALL) {
    return undefined
  }
  return trimmed
}

function instrumentFromFilters(filters: TimelineTransactionFilters): string {
  const accountId = cleanFilterValue(filters.accountId)
  if (accountId) {
    return accountInstrumentValue(accountId)
  }
  const cardId = cleanFilterValue(filters.cardId)
  if (cardId) {
    return cardInstrumentValue(cardId)
  }
  return TRANSACTION_FILTER_ALL
}

function instrumentFilter(instrument: string): {
  accountId?: string
  cardId?: string
} {
  if (instrument.startsWith(ACCOUNT_PREFIX)) {
    const accountId = cleanFilterValue(instrument.slice(ACCOUNT_PREFIX.length))
    return accountId ? { accountId } : {}
  }
  if (instrument.startsWith(CARD_PREFIX)) {
    const cardId = cleanFilterValue(instrument.slice(CARD_PREFIX.length))
    return cardId ? { cardId } : {}
  }
  return {}
}

export function transactionFilterDraftFromFilters(
  filters: TimelineTransactionFilters
): TransactionFilterDraft {
  return {
    type: filters.type ?? TRANSACTION_FILTER_ALL,
    status: filters.status ?? TRANSACTION_FILTER_ALL,
    categoryId: cleanFilterValue(filters.categoryId) ?? TRANSACTION_FILTER_ALL,
    instrument: instrumentFromFilters(filters),
    merchantId: cleanFilterValue(filters.merchantId) ?? TRANSACTION_FILTER_ALL,
    amountMin: filters.amountMin === undefined ? "" : String(filters.amountMin),
    amountMax: filters.amountMax === undefined ? "" : String(filters.amountMax),
  }
}

type AmountBoundResult =
  | { kind: "empty" }
  | { kind: "valid"; value: number }
  | { kind: "invalid"; error: string }

function parseAmountBound(
  raw: string,
  label: "mínimo" | "máximo"
): AmountBoundResult {
  const trimmed = raw.trim()
  if (!trimmed) {
    return { kind: "empty" }
  }
  const parsed = Number(trimmed)
  if (!Number.isFinite(parsed)) {
    return { kind: "invalid", error: "Ingresa un monto válido" }
  }
  if (parsed < 0) {
    return {
      kind: "invalid",
      error: `El monto ${label} no puede ser negativo`,
    }
  }
  return { kind: "valid", value: parsed }
}

export type TransactionFiltersParseResult =
  | { ok: true; filters: TimelineTransactionFilters }
  | { ok: false; error: string }

export function transactionFiltersFromDraft(
  draft: TransactionFilterDraft
): TransactionFiltersParseResult {
  const amountMin = parseAmountBound(draft.amountMin, "mínimo")
  if (amountMin.kind === "invalid") {
    return { ok: false, error: amountMin.error }
  }
  const amountMax = parseAmountBound(draft.amountMax, "máximo")
  if (amountMax.kind === "invalid") {
    return { ok: false, error: amountMax.error }
  }
  if (
    amountMin.kind === "valid" &&
    amountMax.kind === "valid" &&
    amountMin.value > amountMax.value
  ) {
    return {
      ok: false,
      error: "El monto mínimo no puede ser mayor que el monto máximo",
    }
  }

  const type = FINANCE_TRANSACTION_TYPES.find(
    (candidate) => candidate === draft.type
  )
  const status = FINANCE_TRANSACTION_STATUSES.find(
    (candidate) => candidate === draft.status
  )
  const categoryId = cleanFilterValue(draft.categoryId)
  const merchantId = cleanFilterValue(draft.merchantId)

  const filters: TimelineTransactionFilters = {
    ...(type ? { type } : {}),
    ...(status ? { status } : {}),
    ...(categoryId ? { categoryId } : {}),
    ...instrumentFilter(draft.instrument),
    ...(merchantId ? { merchantId } : {}),
    ...(amountMin.kind === "valid" ? { amountMin: amountMin.value } : {}),
    ...(amountMax.kind === "valid" ? { amountMax: amountMax.value } : {}),
  }
  return { ok: true, filters }
}

function hasFilterValue(value: unknown): boolean {
  if (typeof value === "number") {
    return Number.isFinite(value)
  }
  if (typeof value === "boolean") {
    return value
  }
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    value !== TRANSACTION_FILTER_ALL
  )
}

export function hasActiveTransactionFilters(
  filters: TimelineTransactionFilters
): boolean {
  return TRANSACTION_QUERY_FILTER_KEYS.some((key) =>
    hasFilterValue(filters[key])
  )
}

export function countActiveTransactionFilterGroups(
  filters: TimelineTransactionFilters
): number {
  const groups = [
    hasFilterValue(filters.type),
    hasFilterValue(filters.status),
    hasFilterValue(filters.categoryId),
    hasFilterValue(filters.accountId) || hasFilterValue(filters.cardId),
    hasFilterValue(filters.merchantId),
    hasFilterValue(filters.amountMin) || hasFilterValue(filters.amountMax),
  ]
  return groups.filter(Boolean).length
}

/** Un filtro activo oculta los programados para no mezclar resultados. */
export function commitmentsForTransactionFilters<T>(
  commitments: readonly T[],
  filters: TimelineTransactionFilters
): readonly T[] {
  return hasActiveTransactionFilters(filters) ? [] : commitments
}
