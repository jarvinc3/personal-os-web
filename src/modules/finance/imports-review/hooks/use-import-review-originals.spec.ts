import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, createElement } from "react"

import type { ImportReviewOriginalsQuery } from "@/src/modules/finance/imports-review/hooks/use-import-review-originals"
import type {
  FinanceTransaction,
  ImportReviewCandidate,
} from "@/src/modules/finance/shared/types/entities.types"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

type OriginalsHook =
  (typeof import("@/src/modules/finance/imports-review/hooks/use-import-review-originals"))["useImportReviewOriginals"]

type StateSnapshot = {
  ids: readonly string[]
  errorState: ImportReviewOriginalsQuery["errorState"]
  isPending: boolean
  hasNextPage: boolean
}

type FetchHandler = (input: { url: URL; cursor: string | null }) => Response

const CANDIDATE: ImportReviewCandidate = {
  amount: 2500,
  currency: "DOP",
  transactionDate: null,
  suggestedTransactionDate: null,
  merchant: null,
  bankReference: null,
  movementClass: "REFUND",
  last4: null,
  accountNumberLast4: null,
}

const PURCHASE: FinanceTransaction = {
  id: "tx-1",
  type: "DEBIT",
  status: "CONFIRMED",
  editable: "FULL",
  amount: "2500.00",
  currency: "DOP",
  ledgerAmount: "2500.00",
  ledgerCurrency: "DOP",
  amountBaseCurrency: "2500.00",
  exchangeRate: null,
  accountId: "account-1",
  accountName: "Cuenta",
  cardId: null,
  cardName: null,
  categoryId: null,
  merchant: "Supermercado",
  notes: null,
  source: null,
  transactionDate: "2026-11-09T12:00:00.000Z",
  description: null,
  transferGroupId: null,
  transferToAccountId: null,
  transferToAccountName: null,
  transferToCardId: null,
  transferToCardName: null,
}

const FOREIGN_PURCHASE: FinanceTransaction = {
  ...PURCHASE,
  id: "tx-usd",
  currency: "USD",
}

const SMALL_PURCHASE: FinanceTransaction = {
  ...PURCHASE,
  id: "tx-small",
  amount: "100.00",
}

const NEXT_PURCHASE: FinanceTransaction = {
  ...PURCHASE,
  id: "tx-2",
  merchant: "Farmacia",
}

let dom: Awaited<ReturnType<typeof installTestDom>>
let useImportReviewOriginals: OriginalsHook
let supabase: ReturnType<
  (typeof import("@/src/config/supabase/client"))["getSupabaseBrowserClient"]
>
let originalFetch: typeof fetch
let calls: URL[] = []

before(async () => {
  dom = await installTestDom()
  originalFetch = globalThis.fetch
  const hookModule =
    await import("@/src/modules/finance/imports-review/hooks/use-import-review-originals")
  useImportReviewOriginals = hookModule.useImportReviewOriginals
  const { getSupabaseBrowserClient } =
    await import("@/src/config/supabase/client")
  supabase = getSupabaseBrowserClient()
})

after(async () => {
  await supabase.auth.dispose()
  globalThis.fetch = originalFetch
  await dom?.cleanup()
})

beforeEach(async () => {
  calls = []
  await dom.render(null)
})

function jsonResponse(body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  })
}

function serverErrorResponse(): Response {
  return new Response(
    JSON.stringify({ message: "Falla del servidor", code: "INTERNAL" }),
    {
      status: 500,
      headers: { "Content-Type": "application/json" },
    }
  )
}

function OriginalsProbe({
  candidate,
  search,
}: {
  candidate: ImportReviewCandidate
  search: string
}) {
  const query = useImportReviewOriginals({ enabled: true, search, candidate })
  return createElement(
    "div",
    null,
    createElement(
      "output",
      null,
      JSON.stringify({
        ids: query.transactions.map((transaction) => transaction.id),
        errorState: query.errorState,
        isPending: query.isPending,
        hasNextPage: query.hasNextPage,
      } satisfies StateSnapshot)
    ),
    createElement(
      "button",
      { type: "button", "data-action": "retry", onClick: query.onRetry },
      "Reintentar"
    ),
    createElement(
      "button",
      { type: "button", "data-action": "more", onClick: query.onLoadMore },
      "Cargar más"
    )
  )
}

async function mountOriginals(input: {
  search?: string
  handler: FetchHandler
}): Promise<void> {
  globalThis.fetch = ((request: RequestInfo | URL): Promise<Response> => {
    const url = new URL(String(request))
    if (!url.pathname.endsWith("/finance/transactions")) {
      return Promise.resolve(jsonResponse({ data: null }))
    }
    calls.push(url)
    return Promise.resolve(
      input.handler({ url, cursor: url.searchParams.get("cursor") })
    )
  }) as typeof fetch
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  await dom.render(
    createElement(
      QueryClientProvider,
      { client: queryClient },
      createElement(OriginalsProbe, {
        candidate: CANDIDATE,
        search: input.search ?? "",
      })
    )
  )
}

function stateSnapshot(): StateSnapshot {
  const output = dom.container.querySelector("output")
  assert.ok(output?.textContent, "falta el estado del hook")
  return JSON.parse(output.textContent) as StateSnapshot
}

async function clickAction(action: "retry" | "more"): Promise<void> {
  const button = dom.container.querySelector<HTMLButtonElement>(
    `button[data-action="${action}"]`
  )
  assert.ok(button, `falta el botón ${action}`)
  await act(async () => {
    button.click()
  })
}

describe("useImportReviewOriginals", () => {
  it("reintenta el error inicial con la primera página y recorta la búsqueda", async () => {
    await mountOriginals({
      search: "  Super  ",
      handler: ({ cursor }) => {
        if (calls.length === 1) {
          return serverErrorResponse()
        }
        if (cursor) {
          return jsonResponse({
            data: { items: [NEXT_PURCHASE], nextCursor: null, hasMore: false },
          })
        }
        return jsonResponse({
          data: { items: [PURCHASE], nextCursor: null, hasMore: false },
        })
      },
    })

    await dom.waitForScreen(() => {
      assert.equal(stateSnapshot().errorState, "full")
    })
    assert.equal(calls.length, 1)
    assert.equal(calls[0].searchParams.get("search"), "Super")
    assert.equal(calls[0].searchParams.get("type"), "DEBIT")
    assert.equal(calls[0].searchParams.get("status"), "CONFIRMED")

    await clickAction("retry")

    await dom.waitForScreen(() => {
      const state = stateSnapshot()
      assert.equal(state.errorState, "none")
      assert.deepEqual(state.ids, ["tx-1"])
    })
    assert.equal(calls.length, 2)
    assert.equal(calls[1].searchParams.get("cursor"), null)
  })

  it("reintenta la página fallida con fetchNextPage y descarta candidatos que no sirven", async () => {
    await mountOriginals({
      handler: ({ cursor }) => {
        if (!cursor) {
          return jsonResponse({
            data: {
              items: [PURCHASE, FOREIGN_PURCHASE, SMALL_PURCHASE],
              nextCursor: "cursor-2",
              hasMore: true,
            },
          })
        }
        if (calls.length === 2) {
          return serverErrorResponse()
        }
        return jsonResponse({
          data: { items: [NEXT_PURCHASE], nextCursor: null, hasMore: false },
        })
      },
    })

    await dom.waitForScreen(() => {
      const state = stateSnapshot()
      assert.equal(state.errorState, "none")
      assert.deepEqual(state.ids, ["tx-1"])
    })
    assert.equal(calls.length, 1)

    await clickAction("more")

    await dom.waitForScreen(() => {
      const state = stateSnapshot()
      assert.equal(state.errorState, "inline")
      assert.equal(state.hasNextPage, true)
      assert.deepEqual(state.ids, ["tx-1"])
    })
    assert.equal(calls.length, 2)
    assert.equal(calls[1].searchParams.get("cursor"), "cursor-2")

    await clickAction("more")

    await dom.waitForScreen(() => {
      const state = stateSnapshot()
      assert.equal(state.errorState, "none")
      assert.deepEqual(state.ids, ["tx-1", "tx-2"])
    })
    assert.equal(calls.length, 3)
    assert.equal(calls[2].searchParams.get("cursor"), "cursor-2")
  })
})
