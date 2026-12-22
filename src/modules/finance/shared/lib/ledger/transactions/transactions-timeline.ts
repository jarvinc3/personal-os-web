import { FINANCE_TRANSACTIONS_QUERY_KEY } from "@/src/modules/finance/shared/types/api.types"
import { FINANCE_TIMELINE_STALE_TIME_MS } from "@/src/modules/finance/shared/constants/timings"
import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import {
  parseMonthKey,
  type MonthKey,
} from "@/src/modules/finance/shared/lib/ledger/timeline/month-window"
import {
  FINANCE_TIMELINE_MAX_PAGES,
  FINANCE_TIMELINE_PAGE_SIZE,
  buildTransactionsSearchParams,
  transactionsFromPayload,
  type FinanceTransactionsQuery,
  type TimelineTransactionFilters,
} from "./transactions-query-params.ts"
import {
  zonedMonthEnd,
  zonedMonthStart,
} from "@/src/shared/lib/format/zoned-time"

export function timelineMonthQueryKey(
  month: MonthKey,
  timeZone: string,
  filters: TimelineTransactionFilters = {}
) {
  return [
    ...FINANCE_TRANSACTIONS_QUERY_KEY,
    "timeline",
    "month",
    month,
    filters,
    timeZone,
  ] as const
}

export function timelineMonthQuery({
  month,
  get,
  timeZone,
  filters = {},
}: {
  month: MonthKey
  get: (path: string) => Promise<unknown>
  timeZone: string
  filters?: TimelineTransactionFilters
}) {
  const parsed = parseMonthKey(month)
  return {
    queryKey: timelineMonthQueryKey(month, timeZone, filters),
    staleTime: FINANCE_TIMELINE_STALE_TIME_MS,
    queryFn: () =>
      fetchAllTransactionPages({
        query: {
          ...filters,
          dateFrom: zonedMonthStart(parsed.year, parsed.month, timeZone),
          dateTo: zonedMonthEnd(parsed.year, parsed.month, timeZone),
          limit: FINANCE_TIMELINE_PAGE_SIZE,
        },
        get,
        timeZone,
      }),
  }
}

export function mergeTransactionsById<T extends { id: string }>(
  groups: ReadonlyArray<readonly T[]>
): T[] {
  const byId = new Map<string, T>()
  for (const group of groups) {
    for (const item of group) {
      byId.set(item.id, item)
    }
  }
  return [...byId.values()]
}

export async function fetchAllTransactionPages({
  query,
  get,
  timeZone,
}: {
  query: Omit<FinanceTransactionsQuery, "cursor">
  get: (path: string) => Promise<unknown>
  timeZone: string
}): Promise<FinanceTransaction[]> {
  const items: FinanceTransaction[] = []
  let cursor: string | undefined
  let pages = 0
  for (;;) {
    const search = buildTransactionsSearchParams({ ...query, cursor })
    const payload = await get(`/finance/transactions?${search}`)
    const listed = transactionsFromPayload(payload, timeZone)
    items.push(...listed.items)
    cursor = listed.nextCursor ?? undefined
    pages += 1
    if (!cursor || pages >= FINANCE_TIMELINE_MAX_PAGES) {
      break
    }
  }
  return items
}
