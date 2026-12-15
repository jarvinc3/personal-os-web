import assert from "node:assert/strict"
import { describe, it } from "node:test"

import type { FinanceRecurringPattern } from "@/src/modules/finance/shared/types/entities.types"
import { subscriptionPayloadFromPattern } from "./subscription-view.ts"

describe("subscriptionPayloadFromPattern", () => {
  function pattern(frequency: FinanceRecurringPattern["frequency"]) {
    return {
      id: "pattern-1",
      merchantName: "Netflix",
      avgAmount: "12.99",
      currency: "USD",
      nextExpectedDate: "2026-11-01",
      frequency,
    } as FinanceRecurringPattern
  }

  it("maps a weekly charge", () => {
    const payload = subscriptionPayloadFromPattern(pattern(7))
    assert.equal(payload.billingCycle, "WEEKLY")
    assert.equal(payload.billingInterval, 1)
  })

  it("maps a biweekly charge to a weekly cycle every two", () => {
    const payload = subscriptionPayloadFromPattern(pattern(14))
    assert.equal(payload.billingCycle, "WEEKLY")
    assert.equal(payload.billingInterval, 2)
  })

  it("maps monthly and yearly charges", () => {
    assert.equal(
      subscriptionPayloadFromPattern(pattern(30)).billingCycle,
      "MONTHLY"
    )
    assert.equal(
      subscriptionPayloadFromPattern(pattern(365)).billingCycle,
      "YEARLY"
    )
    const payload = subscriptionPayloadFromPattern(pattern(30))
    assert.equal(payload.sourcePatternId, "pattern-1")
    assert.equal(payload.amount, 12.99)
  })
})
