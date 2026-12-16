import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, createElement } from "react"

import {
  FINANCE_CATEGORIES_QUERY_KEY,
  FINANCE_RECURRING_QUERY_KEY,
} from "@/src/modules/finance/shared/types/api.types"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

type RecurringArchiveSheetModule =
  typeof import("@/src/modules/finance/subscriptions/components/recurring/recurring-archive-sheet")

let sheet: RecurringArchiveSheetModule
let dom: Awaited<ReturnType<typeof installTestDom>>

const DISPLAY = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "es-DO",
}

const PATTERN = {
  id: "pat-1",
  merchantId: null,
  merchant: "spotify",
  merchantName: "Spotify",
  logoUrl: null,
  categoryId: null,
  avgAmount: "100.00",
  currency: "DOP",
  frequency: 30,
  nextExpectedDate: "2026-12-20",
  lastSeenAt: null,
  status: "CONFIRMED",
  kind: "SUBSCRIPTION",
  confidenceScore: 0.9,
  amountTolerancePct: 10,
  monthlyEquivalent: "100.00",
  annualEquivalent: "1200.00",
  daysUntil: 5,
}

before(async () => {
  dom = await installTestDom()
  sheet =
    await import("@/src/modules/finance/subscriptions/components/recurring/recurring-archive-sheet")
})

beforeEach(async () => {
  await dom.render(null)
})

after(async () => {
  await dom?.cleanup()
})

function renderSheet(queryClient: QueryClient): Promise<void> {
  return dom.render(
    createElement(
      QueryClientProvider,
      { client: queryClient },
      createElement(sheet.RecurringArchiveSheet, {
        open: true,
        onOpenChange: () => {},
        display: DISPLAY,
      })
    )
  )
}

describe("RecurringArchiveSheet", () => {
  it("no lleva pie y pinta el vacío de confirmados", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    })
    queryClient.setQueryData(FINANCE_CATEGORIES_QUERY_KEY, [])
    queryClient.setQueryData(
      [...FINANCE_RECURRING_QUERY_KEY, "list", "CONFIRMED"],
      {
        pages: [{ items: [], nextCursor: null, hasMore: false }],
        pageParams: [undefined],
      }
    )
    queryClient.setQueryData(
      [...FINANCE_RECURRING_QUERY_KEY, "list", "DISMISSED"],
      {
        pages: [{ items: [], nextCursor: null, hasMore: false }],
        pageParams: [undefined],
      }
    )

    await renderSheet(queryClient)

    assert.equal(document.querySelector("[data-slot='drawer-footer']"), null)
    assert.match(document.body.textContent ?? "", /Sin recurrentes confirmados/)

    const dismissed = Array.from(document.querySelectorAll("button")).find(
      (button) => (button.textContent ?? "").includes("Descartados")
    )
    assert.ok(dismissed, "falta la pestaña Descartados")
    await act(async () => {
      dismissed.click()
    })
    await dom.waitForScreen(() => {
      assert.match(
        dom.container.ownerDocument.body.textContent ?? "",
        /Sin descartados/
      )
    })
  })

  it("pinta los recurrentes de la bandeja", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    })
    queryClient.setQueryData(FINANCE_CATEGORIES_QUERY_KEY, [])
    queryClient.setQueryData(
      [...FINANCE_RECURRING_QUERY_KEY, "list", "CONFIRMED"],
      {
        pages: [{ items: [PATTERN], nextCursor: null, hasMore: false }],
        pageParams: [undefined],
      }
    )

    await renderSheet(queryClient)

    assert.equal(document.querySelector("[data-slot='drawer-footer']"), null)
    assert.match(document.body.textContent ?? "", /Spotify/)
  })
})
