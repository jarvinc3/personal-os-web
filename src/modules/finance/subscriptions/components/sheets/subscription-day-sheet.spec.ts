import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, createElement } from "react"

import { FINANCE_SUBSCRIPTIONS_QUERY_KEY } from "@/src/modules/finance/shared/types/api.types"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

type DaySheetModule =
  typeof import("@/src/modules/finance/subscriptions/components/sheets/subscription-day-sheet")

let sheet: DaySheetModule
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
const DATE = "2026-12-15"

before(async () => {
  dom = await installTestDom()
  sheet =
    await import("@/src/modules/finance/subscriptions/components/sheets/subscription-day-sheet")
})

beforeEach(async () => {
  await dom.render(null)
})

after(async () => {
  await dom?.cleanup()
})

function menuItem(label: string): HTMLElement | null {
  return (
    Array.from(
      document.querySelectorAll<HTMLElement>('[role="menuitem"]')
    ).find((item) => (item.textContent ?? "").includes(label)) ?? null
  )
}

async function openMenu(): Promise<void> {
  const trigger = document.querySelector<HTMLButtonElement>(
    'button[aria-label="Opciones del día"]'
  )
  assert.ok(trigger, "falta el menú de tres puntos")
  await act(async () => {
    trigger.click()
  })
}

describe("SubscriptionDaySheet", () => {
  it("no lleva pie y agrega desde el menú de tres puntos", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    })
    queryClient.setQueryData(
      [
        ...FINANCE_SUBSCRIPTIONS_QUERY_KEY,
        "upcoming",
        { from: DATE, to: DATE },
      ],
      { from: DATE, to: DATE, items: [] }
    )
    const added: string[] = []

    await dom.render(
      createElement(
        QueryClientProvider,
        { client: queryClient },
        createElement(sheet.SubscriptionDaySheet, {
          open: true,
          onOpenChange: () => {},
          date: DATE,
          isEnabled: true,
          display: DISPLAY,
          today: new Date("2026-12-15T12:00:00"),
          windowDays: 7,
          rowActions: ROW_ACTIONS,
          onAdd: (date: string) => added.push(date),
        })
      )
    )

    assert.equal(document.querySelector("[data-slot='drawer-footer']"), null)
    assert.equal(
      Array.from(document.querySelectorAll("button")).some((button) =>
        (button.textContent ?? "").includes("Agregar")
      ),
      false
    )

    await openMenu()
    await dom.waitForScreen(() => {
      assert.ok(menuItem("Agregar"), "falta Agregar en el menú")
    })

    const item = menuItem("Agregar")
    assert.ok(item)
    await act(async () => {
      item.click()
    })

    assert.deepEqual(added, [DATE])
  })

  it("muestra el resumen y la card de un cobro del día", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    })
    queryClient.setQueryData(
      [
        ...FINANCE_SUBSCRIPTIONS_QUERY_KEY,
        "upcoming",
        { from: DATE, to: DATE },
      ],
      {
        from: DATE,
        to: DATE,
        items: [
          {
            id: "charge-1",
            subscriptionId: "sub-1",
            name: "Música",
            logoUrl: null,
            amount: "500.00",
            currency: "DOP",
            date: DATE,
            daysUntil: 0,
            paymentMethod: null,
          },
        ],
      }
    )

    await dom.render(
      createElement(
        QueryClientProvider,
        { client: queryClient },
        createElement(sheet.SubscriptionDaySheet, {
          open: true,
          onOpenChange: () => {},
          date: DATE,
          isEnabled: true,
          display: DISPLAY,
          today: new Date("2026-12-15T12:00:00"),
          windowDays: 7,
          rowActions: ROW_ACTIONS,
          onAdd: () => {},
        })
      )
    )

    assert.match(document.body.textContent ?? "", /1 cobro/)
    assert.match(document.body.textContent ?? "", /Música/)
  })

  it("muestra varias monedas cuando el día mezcla monedas", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    })
    queryClient.setQueryData(
      [
        ...FINANCE_SUBSCRIPTIONS_QUERY_KEY,
        "upcoming",
        { from: DATE, to: DATE },
      ],
      {
        from: DATE,
        to: DATE,
        items: [
          {
            id: "charge-1",
            subscriptionId: "sub-1",
            name: "Música",
            logoUrl: null,
            amount: "500.00",
            currency: "DOP",
            date: DATE,
            daysUntil: 0,
            paymentMethod: null,
          },
          {
            id: "charge-2",
            subscriptionId: "sub-2",
            name: "Video",
            logoUrl: null,
            amount: "12.00",
            currency: "USD",
            date: DATE,
            daysUntil: 0,
            paymentMethod: null,
          },
        ],
      }
    )

    await dom.render(
      createElement(
        QueryClientProvider,
        { client: queryClient },
        createElement(sheet.SubscriptionDaySheet, {
          open: true,
          onOpenChange: () => {},
          date: DATE,
          isEnabled: true,
          display: DISPLAY,
          today: new Date("2026-12-15T12:00:00"),
          windowDays: 7,
          rowActions: ROW_ACTIONS,
          onAdd: () => {},
        })
      )
    )

    assert.match(document.body.textContent ?? "", /2 cobros/)
    assert.match(document.body.textContent ?? "", /Varias monedas/)
  })

  it("muestra el error con reintento cuando falla la consulta", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    })
    const query = queryClient.getQueryCache().build(queryClient, {
      queryKey: [
        ...FINANCE_SUBSCRIPTIONS_QUERY_KEY,
        "upcoming",
        { from: DATE, to: DATE },
      ],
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
        QueryClientProvider,
        { client: queryClient },
        createElement(sheet.SubscriptionDaySheet, {
          open: true,
          onOpenChange: () => {},
          date: DATE,
          isEnabled: false,
          display: DISPLAY,
          today: new Date("2026-12-15T12:00:00"),
          windowDays: 7,
          rowActions: ROW_ACTIONS,
          onAdd: () => {},
        })
      )
    )

    assert.match(document.body.textContent ?? "", /Reintentar/)
  })

  it("sin fecha abre el día de hoy", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    })
    queryClient.setQueryData(
      [
        ...FINANCE_SUBSCRIPTIONS_QUERY_KEY,
        "upcoming",
        { from: DATE, to: DATE },
      ],
      { from: DATE, to: DATE, items: [] }
    )

    await dom.render(
      createElement(
        QueryClientProvider,
        { client: queryClient },
        createElement(sheet.SubscriptionDaySheet, {
          open: true,
          onOpenChange: () => {},
          date: null,
          isEnabled: true,
          display: DISPLAY,
          today: new Date("2026-12-15T12:00:00"),
          windowDays: 7,
          rowActions: ROW_ACTIONS,
          onAdd: () => {},
        })
      )
    )

    assert.match(document.body.textContent ?? "", /Sin suscripciones este día/)
  })

  it("pinta la carga sin pie y con el menú de tres puntos", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    })

    await dom.render(
      createElement(
        QueryClientProvider,
        { client: queryClient },
        createElement(sheet.SubscriptionDaySheet, {
          open: true,
          onOpenChange: () => {},
          date: DATE,
          isEnabled: false,
          display: DISPLAY,
          today: new Date("2026-12-15T12:00:00"),
          windowDays: 7,
          rowActions: ROW_ACTIONS,
          onAdd: () => {},
        })
      )
    )

    assert.equal(document.querySelector("[data-slot='drawer-footer']"), null)
    assert.ok(
      document.querySelector('button[aria-label="Opciones del día"]'),
      "falta el menú de tres puntos"
    )
  })
})
