import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"

/** Query param que guarda el modo selección y los movimientos elegidos. */
export const TRANSACTION_SELECTION_QUERY_KEY = "seleccion"

type SearchParamsLike = {
  get(name: string): string | null
}

export type TransactionSelection = {
  /** El modo está activo en cuanto el param existe, aunque no haya nada elegido. */
  active: boolean
  selectedIds: string[]
}

function parseIds(raw: string): string[] {
  return raw
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean)
}

export function readTransactionSelection(
  searchParams: SearchParamsLike
): TransactionSelection {
  const raw = searchParams.get(TRANSACTION_SELECTION_QUERY_KEY)
  if (raw === null) {
    return { active: false, selectedIds: [] }
  }
  return { active: true, selectedIds: parseIds(raw) }
}

export function toggleTransactionSelection(
  selectedIds: readonly string[],
  id: string
): string[] {
  if (selectedIds.includes(id)) {
    return selectedIds.filter((current) => current !== id)
  }
  return [...selectedIds, id]
}

/** URL de Transacciones con la selección escrita, o null si no cambia. */
export function transactionSelectionUrl({
  pathname,
  query,
  active,
  selectedIds,
}: {
  pathname: string
  query: string
  active: boolean
  selectedIds: readonly string[]
}): string | null {
  const params = new URLSearchParams(query)
  const current = params.get(TRANSACTION_SELECTION_QUERY_KEY)
  const nextSelection = active ? selectedIds.join(",") : null
  if ((current ?? null) === nextSelection) {
    return null
  }

  if (nextSelection === null) {
    params.delete(TRANSACTION_SELECTION_QUERY_KEY)
  } else {
    params.set(TRANSACTION_SELECTION_QUERY_KEY, nextSelection)
  }

  const search = params.toString()
  return search ? `${pathname}?${search}` : pathname
}

/** Los elegidos que la lista tiene cargados, en el orden de la lista. */
export function selectedTransactions(
  items: readonly FinanceTransaction[],
  selectedIds: readonly string[]
): FinanceTransaction[] {
  return items.filter((item) => selectedIds.includes(item.id))
}
