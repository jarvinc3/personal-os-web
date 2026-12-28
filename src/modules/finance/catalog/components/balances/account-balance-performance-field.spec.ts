import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { AccountBalancePerformanceField } from "./account-balance-performance-field"
import { accountBalanceInvestmentOption } from "@/src/modules/finance/catalog/lib/account-balance-form"

describe("AccountBalancePerformanceField", () => {
  it("labels an investment rise as rendimiento", () => {
    const option = accountBalanceInvestmentOption("INVESTMENT", 250)
    assert.ok(option)
    const html = renderToStaticMarkup(
      createElement(AccountBalancePerformanceField, {
        option,
        checked: false,
        onCheckedChange: () => {},
      })
    )

    assert.match(html, /Es un rendimiento/)
    assert.match(html, /no como ingreso/)
  })

  it("labels an investment drop as pérdida", () => {
    const option = accountBalanceInvestmentOption("INVESTMENT", -80)
    assert.ok(option)
    const html = renderToStaticMarkup(
      createElement(AccountBalancePerformanceField, {
        option,
        checked: true,
        onCheckedChange: () => {},
      })
    )

    assert.match(html, /Es una pérdida/)
    assert.match(html, /no como gasto/)
  })
})
