"use client"

import { useMemo } from "react"

import {
  useMerchant,
  useMerchants,
} from "@/src/modules/finance/shared/hooks/accounts/use-merchants"
import type {
  FinanceMerchant,
  FinanceMerchantKind,
  FinanceTransaction,
} from "@/src/modules/finance/shared/types/entities.types"
import { infiniteListItems } from "@/src/modules/finance/shared/lib/query/finance-query-options"
import { foldSearchText } from "@/src/shared/lib/format/search-text"

/**
 * Resuelve el comercio u origen que ya trae un movimiento o un prefill, para
 * pintar su card aunque no se haya elegido desde el picker en esta sesión.
 */
export function useTransactionMerchantLookup({
  enabled,
  isEdit,
  transaction,
  merchantName,
  kind,
  skip,
}: {
  enabled: boolean
  isEdit: boolean
  transaction: FinanceTransaction | null
  merchantName: string
  kind: FinanceMerchantKind
  skip: boolean
}): FinanceMerchant | null {
  const trimmed = merchantName.trim()
  const canLookup = enabled && !skip && trimmed.length > 0
  const targetId = isEdit ? (transaction?.merchantId ?? null) : null
  const detailQuery = useMerchant(canLookup && Boolean(targetId), targetId)
  const shouldSearch = canLookup && (!targetId || Boolean(detailQuery.isError))
  const searchQuery = useMerchants(shouldSearch, {
    kind,
    search: trimmed || undefined,
  })
  const fromSearch = useMemo(() => {
    const needle = foldSearchText(trimmed)
    if (!needle) {
      return null
    }
    return (
      infiniteListItems(searchQuery.data).find((merchant) => {
        if (targetId && merchant.id === targetId) {
          return true
        }
        const sameName = foldSearchText(merchant.name) === needle
        const sameKind = merchant.kind === undefined || merchant.kind === kind
        return sameName && sameKind
      }) ?? null
    )
  }, [kind, searchQuery.data, targetId, trimmed])

  return detailQuery.data ?? fromSearch
}
