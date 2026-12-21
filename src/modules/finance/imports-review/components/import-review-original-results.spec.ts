import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { act, createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { ImportReviewOriginalResults } from "@/src/modules/finance/imports-review/components/import-review-original-results"
import type { ImportReviewOriginalsQuery } from "@/src/modules/finance/imports-review/hooks/use-import-review-originals"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

const DISPLAY: FinanceMoneyDisplay = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "es-DO",
}

const QUERY: ImportReviewOriginalsQuery = {
  transactions: [],
  error: null,
  errorState: "none",
  isPending: false,
  isFetching: false,
  isFetchingNextPage: false,
  hasNextPage: false,
  onRetry: () => {},
  onLoadMore: () => {},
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

function renderResults(input: {
  transactions?: readonly FinanceTransaction[]
  query?: Partial<ImportReviewOriginalsQuery>
}): string {
  const noop = () => {}
  return renderToStaticMarkup(
    createElement(ImportReviewOriginalResults, {
      categories: [],
      display: DISPLAY,
      query: {
        ...QUERY,
        transactions: input.transactions ?? [],
        ...input.query,
      },
      onSelect: noop,
    })
  )
}

describe("ImportReviewOriginalResults", () => {
  it("muestra el error inicial con reintento", () => {
    const html = renderResults({
      query: {
        errorState: "full",
        error: new Error("fallo de red"),
      },
    })

    assert.match(html, /fallo de red/)
    assert.match(html, /Reintentar/)
  })

  it("muestra esqueleto mientras carga", () => {
    const html = renderResults({ query: { isPending: true } })

    assert.match(html, /aria-hidden="true"/)
  })

  it("explica cuando no hay gastos candidatos", () => {
    const html = renderResults({})

    assert.match(html, /Sin movimientos/)
    assert.match(html, /gastos confirmados/)
  })

  it("pinta los movimientos candidatos", () => {
    const html = renderResults({ transactions: [PURCHASE] })

    assert.match(html, /Supermercado/)
    assert.match(html, /2,500/)
  })

  it("agrega el pie de error si falla la siguiente página", () => {
    const html = renderResults({
      transactions: [PURCHASE],
      query: {
        errorState: "inline",
        error: new Error("siguiente página"),
      },
    })

    assert.match(html, /No se pudieron cargar más movimientos/)
    assert.match(html, /Reintentar/)
  })

  it("deja el centinela de scroll cuando hay más páginas", () => {
    const html = renderResults({
      transactions: [PURCHASE],
      query: { hasNextPage: true },
    })

    assert.match(html, /Cargar más/)
  })
})

describe("ImportReviewOriginalResults retries", () => {
  let dom: Awaited<ReturnType<typeof installTestDom>>

  before(async () => {
    dom = await installTestDom()
  })

  after(async () => {
    await dom?.cleanup()
  })

  beforeEach(async () => {
    await dom.render(null)
  })

  function retryButton(): HTMLButtonElement {
    const button = Array.from(
      dom.container.ownerDocument.querySelectorAll<HTMLButtonElement>("button")
    ).find((candidate) => candidate.textContent?.includes("Reintentar"))
    assert.ok(button, "falta el botón Reintentar")
    return button
  }

  it("reintenta el error inicial con onRetry", async () => {
    let retries = 0
    let loads = 0
    await dom.render(
      createElement(ImportReviewOriginalResults, {
        categories: [],
        display: DISPLAY,
        query: {
          ...QUERY,
          transactions: [],
          errorState: "full",
          error: new Error("fallo de red"),
          onRetry: () => {
            retries += 1
          },
          onLoadMore: () => {
            loads += 1
          },
        },
        onSelect: () => {},
      })
    )

    await act(async () => {
      retryButton().click()
    })

    assert.equal(retries, 1)
    assert.equal(loads, 0)
  })

  it("reintenta la siguiente página fallida con onLoadMore", async () => {
    let retries = 0
    let loads = 0
    await dom.render(
      createElement(ImportReviewOriginalResults, {
        categories: [],
        display: DISPLAY,
        query: {
          ...QUERY,
          transactions: [PURCHASE],
          errorState: "inline",
          error: new Error("siguiente página"),
          onRetry: () => {
            retries += 1
          },
          onLoadMore: () => {
            loads += 1
          },
        },
        onSelect: () => {},
      })
    )

    await act(async () => {
      retryButton().click()
    })

    assert.equal(loads, 1)
    assert.equal(retries, 0)
  })
})
