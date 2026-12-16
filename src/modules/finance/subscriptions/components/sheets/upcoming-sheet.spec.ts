import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { createElement } from "react"

import { FINANCE_SUBSCRIPTIONS_QUERY_KEY } from "@/src/modules/finance/shared/types/api.types"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { TestNextRouter } from "@/src/shared/lib/fixtures/test-next-router"

type UpcomingSheetModule =
  typeof import("@/src/modules/finance/subscriptions/components/sheets/upcoming-sheet")

let sheet: UpcomingSheetModule
let dom: Awaited<ReturnType<typeof installTestDom>>

const ROW_ACTIONS = {
  optionsFor: () => [],
  dialog: null,
  pending: { pausing: false, resuming: false, cancelling: false },
  dismissDialog: () => {},
  confirmDialog: () => {},
}

const DISPLAY = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "es-DO",
}

before(async () => {
  dom = await installTestDom()
  sheet =
    await import("@/src/modules/finance/subscriptions/components/sheets/upcoming-sheet")
})

beforeEach(async () => {
  await dom.render(null)
})

after(async () => {
  await dom?.cleanup()
})

describe("UpcomingSheet", () => {
  it("no lleva pie y conserva la ayuda del encabezado", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    })
    queryClient.setQueryData(
      [...FINANCE_SUBSCRIPTIONS_QUERY_KEY, "upcoming", { days: 7 }],
      { from: "2026-12-15", to: "2026-12-22", items: [] }
    )

    await dom.render(
      createElement(
        TestNextRouter,
        null,
        createElement(
          QueryClientProvider,
          { client: queryClient },
          createElement(sheet.UpcomingSheet, {
            open: true,
            onOpenChange: () => {},
            isEnabled: true,
            display: DISPLAY,
            today: new Date("2026-12-15T12:00:00"),
            windowDays: 7,
            rowActions: ROW_ACTIONS,
          })
        )
      )
    )

    assert.equal(document.querySelector("[data-slot='drawer-footer']"), null)
    assert.match(document.body.textContent ?? "", /Sin cobros próximos/)
    assert.ok(
      document.querySelector(
        'button[aria-label="Ver los conceptos de esta hoja"]'
      ),
      "falta la ayuda del encabezado"
    )
  })

  it("pinta la carga sin pie y con la ayuda del encabezado", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    })

    await dom.render(
      createElement(
        TestNextRouter,
        null,
        createElement(
          QueryClientProvider,
          { client: queryClient },
          createElement(sheet.UpcomingSheet, {
            open: true,
            onOpenChange: () => {},
            isEnabled: false,
            display: DISPLAY,
            today: new Date("2026-12-15T12:00:00"),
            windowDays: 7,
            rowActions: ROW_ACTIONS,
          })
        )
      )
    )

    assert.equal(document.querySelector("[data-slot='drawer-footer']"), null)
    assert.ok(
      document.querySelector(
        'button[aria-label="Ver los conceptos de esta hoja"]'
      ),
      "falta la ayuda del encabezado"
    )
  })

  it("muestra el error con reintento cuando falla la consulta", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    })
    const query = queryClient.getQueryCache().build(queryClient, {
      queryKey: [...FINANCE_SUBSCRIPTIONS_QUERY_KEY, "upcoming", { days: 7 }],
    })
    query.setState({
      status: "error",
      fetchStatus: "idle",
      error: new Error("sin red"),
      data: undefined,
      dataUpdatedAt: 0,
      errorUpdatedAt: Date.now(),
    })

    await dom.render(
      createElement(
        TestNextRouter,
        null,
        createElement(
          QueryClientProvider,
          { client: queryClient },
          createElement(sheet.UpcomingSheet, {
            open: true,
            onOpenChange: () => {},
            isEnabled: false,
            display: DISPLAY,
            today: new Date("2026-12-15T12:00:00"),
            windowDays: 7,
            rowActions: ROW_ACTIONS,
          })
        )
      )
    )

    assert.match(document.body.textContent ?? "", /Reintentar/)
  })

  it("pinta un cobro próximo con su total", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    })
    queryClient.setQueryData(
      [...FINANCE_SUBSCRIPTIONS_QUERY_KEY, "upcoming", { days: 7 }],
      {
        from: "2026-12-15",
        to: "2026-12-22",
        items: [
          {
            id: "charge-1",
            subscriptionId: "sub-1",
            name: "Música",
            logoUrl: null,
            amount: "500.00",
            currency: "DOP",
            date: "2026-12-16",
            daysUntil: 1,
            paymentMethod: null,
          },
        ],
      }
    )

    await dom.render(
      createElement(
        TestNextRouter,
        null,
        createElement(
          QueryClientProvider,
          { client: queryClient },
          createElement(sheet.UpcomingSheet, {
            open: true,
            onOpenChange: () => {},
            isEnabled: true,
            display: DISPLAY,
            today: new Date("2026-12-15T12:00:00"),
            windowDays: 7,
            rowActions: ROW_ACTIONS,
          })
        )
      )
    )

    assert.match(document.body.textContent ?? "", /1 cobro/)
    assert.match(document.body.textContent ?? "", /Música/)
  })
})
