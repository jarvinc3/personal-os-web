import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { QueryClient } from "@tanstack/react-query"

import { afterEntityDeleted } from "@/src/shared/lib/after-entity-deleted.ts"
import {
  BUDGET_LIST_QUERY_KEYS,
  budgetDetailQueryKey,
  budgetTransactionsQueryKey,
  transactionDetailQueryKey,
} from "./delete-query-keys.ts"
import { FINANCE_ANALYTICS_QUERY_KEY } from "@/src/modules/finance/shared/types/api.types"

const BUDGET_ID = "budget-1"
const DETAIL_KEY = budgetDetailQueryKey(BUDGET_ID)
const TRANSACTIONS_KEY = budgetTransactionsQueryKey(BUDGET_ID)
const LIST_KEY = ["finance", "budgets", "infinite", { limit: 20 }] as const

describe("borrado de un presupuesto desde su detalle", () => {
  it("no vuelve a pedir el presupuesto y refresca solo los listados", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    })
    queryClient.setQueryData(DETAIL_KEY, { id: BUDGET_ID })
    queryClient.setQueryData(TRANSACTIONS_KEY, { pages: [] })
    queryClient.setQueryData(LIST_KEY, { pages: [] })
    queryClient.setQueryData(FINANCE_ANALYTICS_QUERY_KEY, { total: 1 })
    const visited: string[] = []

    await afterEntityDeleted({
      queryClient,
      replace: (href) => visited.push(href),
      detailKeys: [DETAIL_KEY, TRANSACTIONS_KEY],
      listKeys: BUDGET_LIST_QUERY_KEYS,
      href: "/finance/planning",
    })

    assert.deepEqual(visited, ["/finance/planning"])
    assert.equal(queryClient.getQueryState(DETAIL_KEY), undefined)
    assert.equal(queryClient.getQueryState(TRANSACTIONS_KEY), undefined)
    assert.equal(queryClient.getQueryState(LIST_KEY)?.isInvalidated, true)
    assert.equal(
      queryClient.getQueryState(FINANCE_ANALYTICS_QUERY_KEY)?.isInvalidated,
      true
    )
  })
})

describe("llaves de detalle", () => {
  it("deja la clave de movimientos del presupuesto estable sin id", () => {
    assert.equal(budgetTransactionsQueryKey(null).at(-1), "")
  })

  it("arma la clave del detalle de un movimiento", () => {
    assert.deepEqual(transactionDetailQueryKey("tx-1").slice(-2), [
      "detail",
      "tx-1",
    ])
  })
})
