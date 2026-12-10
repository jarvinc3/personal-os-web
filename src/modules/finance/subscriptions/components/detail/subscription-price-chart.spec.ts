import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { SubscriptionPriceChart } from "@/src/modules/finance/subscriptions/components/detail/subscription-price-chart"
import { formatFinanceMoney } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"

const display: FinanceMoneyDisplay = {
  currency: "DOP",
  showCents: false,
  compactNumbers: false,
  locale: "es-DO",
}

const series = [
  { date: "2026-07-01", amount: 900 },
  { date: "2026-09-01", amount: 1100 },
  { date: "2026-12-01", amount: 1500 },
]

describe("SubscriptionPriceChart", () => {
  it("anuncia el precio con su importe y su moneda", () => {
    const markup = renderToStaticMarkup(
      createElement(SubscriptionPriceChart, { series, display })
    )
    const current = formatFinanceMoney(1500, display)

    assert.match(markup, /role="img"/)
    assert.ok(markup.includes(`aria-label="Precio actual ${current}"`))
    assert.doesNotMatch(markup, /aria-label="Precio actual DOP"/)
  })

  it("admite una serie plana y un solo punto", () => {
    const flat = renderToStaticMarkup(
      createElement(SubscriptionPriceChart, {
        series: [
          { date: "2026-07-01", amount: 900 },
          { date: "2026-08-01", amount: 900 },
        ],
        display,
      })
    )
    const single = renderToStaticMarkup(
      createElement(SubscriptionPriceChart, {
        series: [{ date: "2026-07-01", amount: 900 }],
        display,
      })
    )

    assert.match(flat, /aria-label="Precio actual/)
    assert.match(single, /aria-label="Precio actual/)
  })

  it("no pinta nada sin serie", () => {
    assert.equal(
      renderToStaticMarkup(
        createElement(SubscriptionPriceChart, { series: [], display })
      ),
      ""
    )
  })
})
