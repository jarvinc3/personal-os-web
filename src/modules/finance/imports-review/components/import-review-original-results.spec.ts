import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { ImportReviewOriginalResults } from "@/src/modules/finance/imports-review/components/import-review-original-results"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"

const DISPLAY: FinanceMoneyDisplay = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "es-DO",
}

const STATE = {
  isPending: false,
  isError: false,
  isFetching: false,
  isFetchingNextPage: false,
  hasNextPage: false,
  error: null,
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
  state?: Partial<typeof STATE>
}): string {
  const noop = () => {}
  return renderToStaticMarkup(
    createElement(ImportReviewOriginalResults, {
      transactions: input.transactions ?? [],
      categories: [],
      display: DISPLAY,
      state: { ...STATE, ...input.state },
      onRetry: noop,
      onLoadMore: noop,
      onSelect: noop,
    })
  )
}

describe("ImportReviewOriginalResults", () => {
  it("muestra el error inicial con reintento", () => {
    const html = renderResults({
      state: {
        isError: true,
        error: new Error("fallo de red"),
      },
    })

    assert.match(html, /fallo de red/)
    assert.match(html, /Reintentar/)
  })

  it("muestra esqueleto mientras carga", () => {
    const html = renderResults({ state: { isPending: true } })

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
      state: { isError: true, error: new Error("siguiente página") },
    })

    assert.match(html, /No se pudieron cargar más movimientos/)
    assert.match(html, /Reintentar/)
  })

  it("deja el centinela de scroll cuando hay más páginas", () => {
    const html = renderResults({
      transactions: [PURCHASE],
      state: { hasNextPage: true },
    })

    assert.match(html, /Cargar más/)
  })
})
