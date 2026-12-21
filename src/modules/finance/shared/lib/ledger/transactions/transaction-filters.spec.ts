import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  EMPTY_TRANSACTION_FILTER_DRAFT,
  TRANSACTION_FILTER_ALL,
  commitmentsForTransactionFilters,
  countActiveTransactionFilterGroups,
  hasActiveTransactionFilters,
  transactionFilterDraftFromFilters,
  transactionFiltersFromDraft,
  type TransactionFilterDraft,
} from "./transaction-filters.ts"

function draft(
  overrides: Partial<TransactionFilterDraft> = {}
): TransactionFilterDraft {
  return { ...EMPTY_TRANSACTION_FILTER_DRAFT, ...overrides }
}

describe("transactionFiltersFromDraft", () => {
  it("maps every control to the API query and never sets both account and card", () => {
    const parsed = transactionFiltersFromDraft(
      draft({
        type: "DEBIT",
        status: "CONFIRMED",
        categoryId: "cat-1",
        instrument: "card:card-1",
        merchantId: "merchant-1",
        amountMin: "10.50",
        amountMax: "200",
      })
    )

    assert.ok(parsed.ok)
    assert.deepEqual(parsed.filters, {
      type: "DEBIT",
      status: "CONFIRMED",
      categoryId: "cat-1",
      cardId: "card-1",
      merchantId: "merchant-1",
      amountMin: 10.5,
      amountMax: 200,
    })
    assert.equal("accountId" in parsed.filters, false)
  })

  it("maps an account selection without a card and drops the all sentinel", () => {
    const parsed = transactionFiltersFromDraft(
      draft({
        categoryId: TRANSACTION_FILTER_ALL,
        instrument: "account:acc-1",
        merchantId: TRANSACTION_FILTER_ALL,
      })
    )

    assert.ok(parsed.ok)
    assert.deepEqual(parsed.filters, { accountId: "acc-1" })
  })

  it("ignores empty amount inputs and keeps zero as an active bound", () => {
    const empty = transactionFiltersFromDraft(
      draft({ amountMin: "  ", amountMax: "" })
    )
    assert.ok(empty.ok)
    assert.deepEqual(empty.filters, {})

    const zero = transactionFiltersFromDraft(draft({ amountMin: "0" }))
    assert.ok(zero.ok)
    assert.deepEqual(zero.filters, { amountMin: 0 })
  })

  it("rejects negative amounts and a minimum greater than the maximum", () => {
    const negative = transactionFiltersFromDraft(draft({ amountMin: "-1" }))
    assert.equal(negative.ok, false)
    assert.match(!negative.ok ? negative.error : "", /negativo/)

    const inverted = transactionFiltersFromDraft(
      draft({ amountMin: "100", amountMax: "50" })
    )
    assert.equal(inverted.ok, false)
    assert.match(
      !inverted.ok ? inverted.error : "",
      /mínimo no puede ser mayor/
    )

    const invalid = transactionFiltersFromDraft(draft({ amountMax: "abc" }))
    assert.equal(invalid.ok, false)
    assert.match(!invalid.ok ? invalid.error : "", /monto válido/)
  })
})

describe("transactionFilterDraftFromFilters", () => {
  it("rebuilds the form values from an applied filter", () => {
    const restored = transactionFilterDraftFromFilters({
      type: "CREDIT",
      status: "PENDING",
      categoryId: "cat-1",
      accountId: "acc-1",
      merchantId: "merchant-1",
      amountMin: 0,
      amountMax: 25,
    })

    assert.equal(restored.type, "CREDIT")
    assert.equal(restored.status, "PENDING")
    assert.equal(restored.categoryId, "cat-1")
    assert.equal(restored.instrument, "account:acc-1")
    assert.equal(restored.merchantId, "merchant-1")
    assert.equal(restored.amountMin, "0")
    assert.equal(restored.amountMax, "25")
  })

  it("returns the all sentinel for empty filters", () => {
    const restored = transactionFilterDraftFromFilters({})
    assert.equal(restored.type, TRANSACTION_FILTER_ALL)
    assert.equal(restored.status, TRANSACTION_FILTER_ALL)
    assert.equal(restored.categoryId, TRANSACTION_FILTER_ALL)
    assert.equal(restored.instrument, TRANSACTION_FILTER_ALL)
    assert.equal(restored.merchantId, TRANSACTION_FILTER_ALL)
    assert.equal(restored.amountMin, "")
    assert.equal(restored.amountMax, "")
  })
})

describe("filter activity helpers", () => {
  it("detects active filters, including zero amounts", () => {
    assert.equal(hasActiveTransactionFilters({}), false)
    assert.equal(hasActiveTransactionFilters({ amountMin: 0 }), true)
    assert.equal(hasActiveTransactionFilters({ type: "DEBIT" }), true)
    assert.equal(hasActiveTransactionFilters({ cardId: "card-1" }), true)
  })

  it("counts the active criteria groups", () => {
    assert.equal(countActiveTransactionFilterGroups({}), 0)
    assert.equal(
      countActiveTransactionFilterGroups({
        type: "DEBIT",
        status: "CONFIRMED",
        categoryId: "cat-1",
        accountId: "acc-1",
        merchantId: "merchant-1",
        amountMin: 10,
        amountMax: 20,
      }),
      6
    )
  })

  it("hides scheduled commitments as soon as a filter is active", () => {
    const commitments = [{ id: "loan:1" }, { id: "sub:1" }]
    assert.deepEqual(commitmentsForTransactionFilters(commitments, {}), [
      { id: "loan:1" },
      { id: "sub:1" },
    ])
    assert.deepEqual(
      commitmentsForTransactionFilters(commitments, { type: "DEBIT" }),
      []
    )
  })
})
