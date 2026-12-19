import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { createElement } from "react"

import {
  FINANCE_TRANSACTIONS_QUERY_KEY,
  type FinancePaginated,
} from "@/src/modules/finance/shared/types/api.types"
import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import { DEVICE_TIME_ZONE } from "@/src/modules/settings/hooks/use-user-time-zone"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

type OriginalSheetModule =
  typeof import("@/src/modules/finance/imports-review/components/import-review-original-sheet")

const DISPLAY = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "es-DO",
}

const CANDIDATE = {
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

let sheetModule: OriginalSheetModule
let dom: Awaited<ReturnType<typeof installTestDom>>

before(async () => {
  dom = await installTestDom()
  sheetModule =
    await import("@/src/modules/finance/imports-review/components/import-review-original-sheet")
})

after(async () => {
  await dom?.cleanup()
})

beforeEach(async () => {
  await dom.render(null)
})

async function renderPicker(input: {
  open: boolean
  page?: FinancePaginated<FinanceTransaction>
}): Promise<void> {
  const noop = () => {}
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  })
  if (input.page) {
    queryClient.setQueryData(
      [
        ...FINANCE_TRANSACTIONS_QUERY_KEY,
        "import-review-originals",
        "",
        DEVICE_TIME_ZONE,
      ],
      {
        pages: [input.page],
        pageParams: [undefined],
      }
    )
  }
  await dom.render(
    createElement(
      QueryClientProvider,
      { client: queryClient },
      createElement(sheetModule.ImportReviewOriginalSheet, {
        open: input.open,
        onOpenChange: noop,
        candidate: CANDIDATE,
        categories: [],
        display: DISPLAY,
        onSelect: noop,
      })
    )
  )
}

function bodyText(): string {
  return dom.container.ownerDocument.body.textContent ?? ""
}

describe("ImportReviewOriginalSheet", () => {
  it("no muestra la hoja cerrada", async () => {
    await renderPicker({ open: false })

    assert.doesNotMatch(bodyText(), /Movimiento original/)
  })

  it("pinta los movimientos de la primera página", async () => {
    await renderPicker({
      open: true,
      page: { items: [PURCHASE], nextCursor: null, hasMore: false },
    })

    await dom.waitForScreen(() => {
      assert.match(bodyText(), /Movimiento original/)
      assert.match(bodyText(), /Supermercado/)
      assert.match(bodyText(), /2,500/)
    })
  })
})
