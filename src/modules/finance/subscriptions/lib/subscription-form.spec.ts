import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { CATALOG_NONE } from "@/src/modules/finance/shared/constants/catalog"
import type { FinanceSubscription } from "@/src/modules/finance/shared/types/entities.types"
import {
  hasPaymentMethodTarget,
  subscriptionFormSchema,
  subscriptionPayload,
  toSubscriptionFormValues,
} from "./subscription-form.ts"

const baseValues = toSubscriptionFormValues(null, {
  defaultCurrency: "DOP",
})

function subscription(
  overrides: Partial<FinanceSubscription> = {}
): FinanceSubscription {
  return {
    id: "sub-1",
    name: "Netflix",
    normalizedKey: "NETFLIX",
    domain: "netflix.com",
    logoUrl: null,
    amount: "580.00",
    currency: "DOP",
    billingCycle: "QUARTERLY",
    billingInterval: 3,
    anchorDate: "2026-09-14T00:00:00.000Z",
    nextBillingDate: "2026-12-14",
    trialEndsAt: "2026-10-01T00:00:00.000Z",
    status: "ACTIVE",
    pausedAt: null,
    cancelledAt: null,
    reminderDaysBefore: 5,
    lastRemindedFor: null,
    lastChargeMismatch: false,
    lastPaymentAmount: null,
    cardId: "card-1",
    cardName: "Visa",
    accountId: null,
    accountName: null,
    categoryId: "cat-1",
    category: null,
    paymentMethod: null,
    manageUrl: "https://netflix.com/account",
    notes: "Con la cuenta de casa",
    sourcePatternId: null,
    monthlyEquivalent: "193.33",
    annualEquivalent: "2320.00",
    daysUntil: 0,
    createdAt: "2023-03-12T00:00:00.000Z",
    updatedAt: "2026-10-14T00:00:00.000Z",
    ...overrides,
  }
}

describe("toSubscriptionFormValues", () => {
  it("uses the finance defaults when creating", () => {
    assert.equal(baseValues.currency, "DOP")
    assert.equal(baseValues.billingCycle, "MONTHLY")
    assert.equal(baseValues.billingInterval, "1")
    assert.equal(baseValues.cardId, CATALOG_NONE)
    assert.equal(baseValues.accountId, CATALOG_NONE)
    assert.equal(baseValues.categoryId, CATALOG_NONE)
    assert.equal(baseValues.sourcePatternId, "")
  })

  it("prefills from a detected recurring charge", () => {
    const draft = toSubscriptionFormValues(null, {
      defaultCurrency: "DOP",
      draft: {
        name: "Netflix",
        amount: "12.99",
        currency: "USD",
        sourcePatternId: "pattern-1",
      },
    })
    assert.equal(draft.name, "Netflix")
    assert.equal(draft.amount, "12.99")
    assert.equal(draft.currency, "USD")
    assert.equal(draft.sourcePatternId, "pattern-1")
  })

  it("prefills the first charge from a calendar day draft", () => {
    const values = toSubscriptionFormValues(null, {
      defaultCurrency: "DOP",
      draft: { anchorDate: "2026-10-14" },
    })

    assert.equal(values.anchorDate, "2026-10-14")
    assert.equal(values.name, "")
    assert.equal(values.currency, "DOP")
  })

  it("un borrador sin patron deja el campo vacio", () => {
    const values = toSubscriptionFormValues(
      subscription({ sourcePatternId: null }),
      {
        defaultCurrency: "DOP",
        draft: { name: "Netflix", amount: "12.99", currency: "USD" },
      }
    )

    assert.equal(values.sourcePatternId, "")
  })

  it("prefills every field when the sheet edits a subscription", () => {
    const values = toSubscriptionFormValues(subscription(), {
      defaultCurrency: "DOP",
    })
    assert.equal(values.name, "Netflix")
    assert.equal(values.domain, "netflix.com")
    assert.equal(values.billingCycle, "QUARTERLY")
    assert.equal(values.billingInterval, "3")
    assert.equal(values.anchorDate, "2026-09-14")
    assert.equal(values.trialEndsAt, "2026-10-01")
    assert.equal(values.cardId, "card-1")
    assert.equal(values.accountId, CATALOG_NONE)
    assert.equal(values.categoryId, "cat-1")
    assert.equal(values.manageUrl, "https://netflix.com/account")
    assert.equal(values.notes, "Con la cuenta de casa")
  })

  it("keeps the source pattern the subscription already had", () => {
    const values = toSubscriptionFormValues(
      subscription({ sourcePatternId: "pattern-9" }),
      {
        defaultCurrency: "DOP",
        draft: {
          name: "Netflix",
          amount: "1",
          currency: "USD",
          sourcePatternId: "pattern-1",
        },
      }
    )
    assert.equal(values.sourcePatternId, "pattern-9")
  })
})

describe("subscriptionFormSchema", () => {
  it("rejects a charge without a positive amount", () => {
    const invalidParse = subscriptionFormSchema.safeParse({
      ...baseValues,
      name: "Netflix",
      amount: "0",
    })
    assert.equal(invalidParse.success, false)
  })

  it("accepts a valid form", () => {
    const validParse = subscriptionFormSchema.safeParse({
      ...baseValues,
      name: "Netflix",
      amount: "12.99",
    })
    assert.equal(validParse.success, true)
  })
})

describe("subscriptionPayload", () => {
  it("maps the form to the REST body", () => {
    const payload = subscriptionPayload({
      ...baseValues,
      name: " Spotify ",
      amount: "10,50",
      currency: "usd",
      billingInterval: "2",
      cardId: "card-1",
      categoryId: "cat-1",
      trialEndsAt: "",
    })
    assert.equal(payload.name, "Spotify")
    assert.equal(payload.amount, 10.5)
    assert.equal(payload.currency, "USD")
    assert.equal(payload.billingInterval, 2)
    assert.equal(payload.reminderDaysBefore, undefined)
    assert.equal(payload.cardId, "card-1")
    assert.equal(payload.categoryId, "cat-1")
    assert.equal(payload.trialEndsAt, null)
    assert.equal(payload.accountId, null)
  })

  it("clears optional fields on edit instead of leaving them unchanged", () => {
    const payload = subscriptionPayload({
      ...baseValues,
      name: "Spotify",
      amount: "10.00",
      cardId: CATALOG_NONE,
      accountId: CATALOG_NONE,
      categoryId: CATALOG_NONE,
      trialEndsAt: "",
      manageUrl: "",
      notes: "",
    })
    assert.equal(payload.domain, null)
    assert.equal(payload.trialEndsAt, null)
    assert.equal(payload.cardId, null)
    assert.equal(payload.accountId, null)
    assert.equal(payload.categoryId, null)
    assert.equal(payload.manageUrl, null)
    assert.equal(payload.notes, null)
    assert.equal(payload.sourcePatternId, null)
  })

  it("reports whether the payments have a card or an account", () => {
    assert.equal(
      hasPaymentMethodTarget({ cardId: "card-1", accountId: CATALOG_NONE }),
      true
    )
    assert.equal(
      hasPaymentMethodTarget({ cardId: CATALOG_NONE, accountId: "acc-1" }),
      true
    )
    assert.equal(
      hasPaymentMethodTarget({
        cardId: CATALOG_NONE,
        accountId: CATALOG_NONE,
      }),
      false
    )
  })

  it("keeps the account the user picked", () => {
    const payload = subscriptionPayload({
      ...baseValues,
      name: "Spotify",
      amount: "10",
      cardId: CATALOG_NONE,
      accountId: "acc-1",
      categoryId: CATALOG_NONE,
    })
    assert.equal(payload.accountId, "acc-1")
    assert.equal(payload.cardId, null)
    assert.equal(payload.categoryId, null)
  })

  it("keeps the source pattern when it came from a suggestion", () => {
    const payload = subscriptionPayload({
      ...baseValues,
      name: "Netflix",
      amount: "12.99",
      sourcePatternId: "pattern-1",
    })
    assert.equal(payload.sourcePatternId, "pattern-1")
  })
})
