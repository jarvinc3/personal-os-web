import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { QueryClient, type QueryKey } from "@tanstack/react-query"

import { afterEntityDeleted } from "./after-entity-deleted.ts"

const DETAIL_KEY = ["finance", "budgets", "detail", "budget-1"] as const
const CHILD_KEY = ["finance", "budgets", "transactions", "budget-1"] as const
const LIST_KEY = ["finance", "budgets", "infinite"] as const
const HREF = "/finance/planning"

function seededQueryClient() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  queryClient.setQueryData(DETAIL_KEY, { id: "budget-1" })
  queryClient.setQueryData(CHILD_KEY, { pages: [] })
  queryClient.setQueryData(LIST_KEY, { pages: [] })
  return queryClient
}

describe("afterEntityDeleted", () => {
  it("quita el detalle y sus hijos antes de refrescar solo los listados", async () => {
    const queryClient = seededQueryClient()
    const visited: string[] = []

    await afterEntityDeleted({
      queryClient,
      replace: (href) => visited.push(href),
      detailKeys: [DETAIL_KEY, CHILD_KEY],
      listKeys: [{ queryKey: LIST_KEY }],
      href: HREF,
    })

    assert.deepEqual(visited, [HREF])
    assert.equal(queryClient.getQueryState(DETAIL_KEY), undefined)
    assert.equal(queryClient.getQueryState(CHILD_KEY), undefined)
    assert.deepEqual(queryClient.getQueryData(LIST_KEY), { pages: [] })
    assert.equal(queryClient.getQueryState(LIST_KEY)?.isInvalidated, true)
  })

  it("navega antes de invalidar y conserva el filtro exacto", async () => {
    const calls: string[] = []
    const invalidations: Array<{ queryKey: QueryKey; exact?: boolean }> = []
    const queryClient = {
      cancelQueries: async ({ queryKey }: { queryKey: QueryKey }) => {
        calls.push(`cancel:${JSON.stringify(queryKey)}`)
      },
      removeQueries: ({ queryKey }: { queryKey: QueryKey }) => {
        calls.push(`remove:${JSON.stringify(queryKey)}`)
      },
      invalidateQueries: (filters: { queryKey: QueryKey; exact?: boolean }) => {
        calls.push(`invalidate:${JSON.stringify(filters.queryKey)}`)
        invalidations.push(filters)
        return Promise.resolve()
      },
    } as unknown as QueryClient
    const exactListKey = ["finance", "loans"] as const

    await afterEntityDeleted({
      queryClient,
      replace: (href) => calls.push(`replace:${href}`),
      detailKeys: [DETAIL_KEY, CHILD_KEY],
      listKeys: [
        { queryKey: exactListKey, exact: true },
        { queryKey: LIST_KEY },
      ],
      href: HREF,
    })

    assert.deepEqual(calls, [
      `cancel:${JSON.stringify(DETAIL_KEY)}`,
      `cancel:${JSON.stringify(CHILD_KEY)}`,
      `remove:${JSON.stringify(DETAIL_KEY)}`,
      `remove:${JSON.stringify(CHILD_KEY)}`,
      `replace:${HREF}`,
      `invalidate:${JSON.stringify(exactListKey)}`,
      `invalidate:${JSON.stringify(LIST_KEY)}`,
    ])
    assert.deepEqual(
      invalidations.map(({ queryKey, exact }) => ({ queryKey, exact })),
      [
        { queryKey: exactListKey, exact: true },
        { queryKey: LIST_KEY, exact: undefined },
      ]
    )
  })
})
