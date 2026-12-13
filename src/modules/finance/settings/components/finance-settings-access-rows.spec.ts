import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { FinanceSettingsAccessRows } from "@/src/modules/finance/settings/components/finance-settings-access-rows"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"

describe("FinanceSettingsAccessRows", () => {
  it("cada acceso es un enlace con su ruta, no un botón que navega a mano", () => {
    const markup = renderToStaticMarkup(
      createElement(FinanceSettingsAccessRows)
    )

    for (const href of [
      APP_ROUTES.app.financeCategories,
      APP_ROUTES.app.settingsFinanceCurrencies,
      APP_ROUTES.app.financeBankCharges,
    ]) {
      assert.match(markup, new RegExp(`<a [^>]*href="${href}"`))
    }

    assert.doesNotMatch(markup, /<button/)
  })
})
