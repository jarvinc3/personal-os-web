import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  buildViewSuggestionScope,
  viewSuggestionQueryString,
  viewSuggestionScopeFromContext,
  viewSuggestionScopeKey,
} from "./view-suggestions.ts"

function params(query = "") {
  return new URLSearchParams(query)
}

describe("buildViewSuggestionScope", () => {
  it("uses the route and the tab as the view, without filters", () => {
    const scope = buildViewSuggestionScope({
      pathname: "/finance/transactions",
      searchParams: params("tab=pending&month=2026-11&sheet=other-sheet"),
    })

    assert.deepEqual(scope, {
      route: "/finance/transactions",
      view: "pending",
    })
  })

  it("uses the open sheet only when requested", () => {
    const scope = buildViewSuggestionScope({
      pathname: "/finance/planning",
      searchParams: params("sheet=budget-sheet&sheetId=b-1"),
      includeSheet: true,
    })

    assert.deepEqual(scope, {
      route: "/finance/planning",
      sheet: "budget-sheet",
    })
  })

  it("ignores the overlay sheet and prefers the view", () => {
    const scope = buildViewSuggestionScope({
      pathname: "/intelligence",
      searchParams: params("sheet=agent-chat&tab=messages"),
      includeSheet: true,
    })

    assert.deepEqual(scope, {
      route: "/intelligence",
      view: "messages",
    })
  })
})

describe("viewSuggestionScopeFromContext", () => {
  it("keeps sheet before view and ignores entity and filters", () => {
    assert.deepEqual(
      viewSuggestionScopeFromContext({
        route: "/finance/transactions",
        sheet: "transaction-options-sheet",
        view: "pending",
        entityRef: {
          type: "transaction",
          id: "00000000-0000-4000-8000-000000000001",
        },
        filters: { month: "2026-11" },
      }),
      { route: "/finance/transactions", sheet: "transaction-options-sheet" }
    )
    assert.deepEqual(
      viewSuggestionScopeFromContext({
        route: "/finance/planning",
        view: "budgets",
      }),
      { route: "/finance/planning", view: "budgets" }
    )
  })
})

describe("viewSuggestionQueryString", () => {
  it("sends route plus view or sheet, never both", () => {
    assert.equal(
      viewSuggestionQueryString({
        route: "/finance/transactions",
        view: "pending",
      }),
      "route=%2Ffinance%2Ftransactions&view=pending"
    )
    assert.equal(
      viewSuggestionQueryString({
        route: "/finance/transactions",
        sheet: "transaction-options-sheet",
      }),
      "route=%2Ffinance%2Ftransactions&sheet=transaction-options-sheet"
    )
  })
})
