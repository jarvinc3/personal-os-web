import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { ApiError } from "@/src/config/api-client"
import { homeWeeklySummaryView } from "@/src/modules/finance/dashboard/lib/home-weekly-summary-view"
import type { WeeklySummary } from "@/src/modules/finance/dashboard/hooks/use-weekly-summary"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { ERROR_MESSAGES } from "@/src/shared/lib/feedback/error-messages"

const SUMMARY: WeeklySummary = {
  weekStart: "2025-01-06",
  weekEnd: "2025-01-12",
  currency: "DOP",
  expenses: "100",
  averageExpenses: "90",
  topCategories: [],
  budgetsAtRisk: [],
  upcomingInstallments: [],
  cardDueDates: [],
  pendingEmails: 0,
}

const DISPLAY: FinanceMoneyDisplay = {
  currency: "DOP",
  showCents: false,
  compactNumbers: false,
  locale: "es-DO",
}

describe("homeWeeklySummaryView", () => {
  it("con el resumen cargado deja pintar el contenido", () => {
    const view = homeWeeklySummaryView({
      error: null,
      summary: SUMMARY,
      display: DISPLAY,
    })

    assert.equal(view.kind, "ready")
  })

  it("sin resumen todavía anuncia carga, no un hueco", () => {
    assert.equal(
      homeWeeklySummaryView({ error: null, summary: undefined, display: null })
        .kind,
      "loading"
    )
  })

  it("un fallo manda sobre la falta de datos y trae su mensaje", () => {
    const view = homeWeeklySummaryView({
      error: new ApiError(500, "boom"),
      summary: undefined,
      display: null,
    })

    assert.equal(view.kind, "error")
    assert.equal(
      view.kind === "error" ? view.message : "",
      ERROR_MESSAGES.connection
    )
  })
})
