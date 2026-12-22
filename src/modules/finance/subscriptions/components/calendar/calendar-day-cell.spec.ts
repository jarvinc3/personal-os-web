import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { CalendarDayCell } from "@/src/modules/finance/subscriptions/components/calendar/calendar-day-cell"
import type { SubscriptionCalendarDay } from "@/src/modules/finance/subscriptions/lib/subscription-calendar"
import type { FinanceSubscriptionUpcomingCharge } from "@/src/modules/finance/shared/types/entities.types"

function charge(
  overrides: Partial<FinanceSubscriptionUpcomingCharge> = {}
): FinanceSubscriptionUpcomingCharge {
  return {
    id: "sub-1",
    subscriptionId: "sub-1",
    name: "Netflix",
    logoUrl: null,
    amount: "100.00",
    currency: "DOP",
    date: "2026-10-14",
    daysUntil: 0,
    paymentMethod: null,
    ...overrides,
  }
}

function day(
  charges: readonly FinanceSubscriptionUpcomingCharge[]
): SubscriptionCalendarDay {
  return {
    date: "2026-10-14",
    dayNumber: 14,
    inMonth: true,
    isToday: false,
    inWindow: true,
    charges: [...charges],
  }
}

function render(charges: readonly FinanceSubscriptionUpcomingCharge[]): string {
  return renderToStaticMarkup(
    createElement(CalendarDayCell, {
      day: day(charges),
      selected: false,
      locale: "es-DO",
      onSelect: () => {},
    })
  )
}

describe("CalendarDayCell", () => {
  it("pila los dos logos de un día con dos cobros", () => {
    const markup = render([
      charge(),
      charge({
        id: "sub-2",
        subscriptionId: "sub-2",
        name: "Spotify",
      }),
    ])

    assert.match(markup, /data-slot="brand-logo-stack"/)
    assert.equal(markup.match(/data-slot="avatar"/g)?.length, 2)
    assert.match(markup, /aria-label="Netflix"/)
    assert.match(markup, /aria-label="Spotify"/)
    assert.match(markup, /margin-left:-4px/)
    assert.match(markup, /ring-1 ring-background/)
  })

  it("un día con un solo cobro pinta su logo suelto", () => {
    const markup = render([charge()])

    assert.doesNotMatch(markup, /data-slot="brand-logo-stack"/)
    assert.equal(markup.match(/data-slot="avatar"/g)?.length, 1)
    assert.match(markup, /aria-label="Netflix"/)
  })

  it("un día sin cobros no pinta logos", () => {
    const markup = render([])

    assert.doesNotMatch(markup, /data-slot="avatar"/)
  })
})
