"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useCallback } from "react"

import {
  readTransactionSelection,
  toggleTransactionSelection,
  transactionSelectionUrl,
} from "@/src/modules/finance/transactions/lib/transaction/selection/transaction-selection"

type SelectionTarget = {
  active: boolean
  selectedIds: string[]
}

/**
 * Modo selección de la lista de Transacciones. Los ids viven en la URL, como
 * en Cobros: recargar o volver a la vista encuentra la misma selección.
 */
export function useTransactionSelection() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const query = String(searchParams)
  const { active, selectedIds } = readTransactionSelection(searchParams)

  const apply = useCallback(
    (target: SelectionTarget) => {
      const url = transactionSelectionUrl({ pathname, query, ...target })
      if (!url) {
        return
      }
      router.replace(url, { scroll: false })
    },
    [pathname, query, router]
  )

  return {
    active,
    selectedIds,
    /** Entra al modo con un movimiento ya elegido, desde el menú de la card. */
    startWith: useCallback(
      (id: string) => apply({ active: true, selectedIds: [id] }),
      [apply]
    ),
    toggle: useCallback(
      (id: string) =>
        apply({
          active: true,
          selectedIds: toggleTransactionSelection(selectedIds, id),
        }),
      [apply, selectedIds]
    ),
    selectMany: useCallback(
      (ids: readonly string[]) =>
        apply({ active: true, selectedIds: [...ids] }),
      [apply]
    ),
    exit: useCallback(() => apply({ active: false, selectedIds: [] }), [apply]),
  }
}

export type TransactionSelectionMode = ReturnType<
  typeof useTransactionSelection
>
