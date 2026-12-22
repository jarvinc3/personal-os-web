import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { createElement } from "react"

import { FINANCE_SUBSCRIPTIONS_QUERY_KEY } from "@/src/modules/finance/shared/types/api.types"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { TestNextRouter } from "@/src/shared/lib/fixtures/test-next-router"

type AlertsSheetModule =
  typeof import("@/src/modules/finance/subscriptions/components/sheets/alerts-sheet")

let sheet: AlertsSheetModule
let dom: Awaited<ReturnType<typeof installTestDom>>

const DISPLAY = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "es-DO",
}

before(async () => {
  dom = await installTestDom()
  sheet =
    await import("@/src/modules/finance/subscriptions/components/sheets/alerts-sheet")
})

beforeEach(async () => {
  await dom.render(null)
})

after(async () => {
  await dom?.cleanup()
})

describe("AlertsSheet", () => {
  it("deja Marcar vistas en el pie junto a la ayuda y sin menú de tres puntos", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    })

    await dom.render(
      createElement(
        TestNextRouter,
        { initialPath: "/finance/subscriptions" },
        createElement(
          QueryClientProvider,
          { client: queryClient },
          createElement(sheet.AlertsSheet, {
            open: true,
            onOpenChange: () => {},
            isEnabled: false,
            display: DISPLAY,
            today: new Date("2026-12-15T12:00:00"),
            windowDays: 7,
          })
        )
      )
    )

    const footer = document.querySelector<HTMLElement>(
      "[data-slot='drawer-footer']"
    )
    assert.ok(footer, "falta el pie de la hoja")
    const markAll = Array.from(footer.querySelectorAll("button")).find(
      (button) => (button.textContent ?? "").includes("Marcar vistas")
    )
    assert.ok(markAll, "falta Marcar vistas en el pie")
    assert.equal(markAll.disabled, true)
    assert.ok(
      document.querySelector(
        'button[aria-label="Ver los conceptos de esta hoja"]'
      ),
      "falta la ayuda del encabezado"
    )
    assert.equal(
      document.querySelector('button[aria-label="Opciones de las alertas"]'),
      null
    )
  })

  it("pinta el vacío cuando no hay alertas", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    })
    queryClient.setQueryData([...FINANCE_SUBSCRIPTIONS_QUERY_KEY, "alerts"], [])

    await dom.render(
      createElement(
        TestNextRouter,
        { initialPath: "/finance/subscriptions" },
        createElement(
          QueryClientProvider,
          { client: queryClient },
          createElement(sheet.AlertsSheet, {
            open: true,
            onOpenChange: () => {},
            isEnabled: true,
            display: DISPLAY,
            today: new Date("2026-12-15T12:00:00"),
            windowDays: 7,
          })
        )
      )
    )

    assert.match(document.body.textContent ?? "", /Sin alertas/)
  })

  it("pinta una alerta y deja Marcar vistas habilitado", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    })
    queryClient.setQueryData(
      [...FINANCE_SUBSCRIPTIONS_QUERY_KEY, "alerts"],
      [
        {
          id: "alert-1",
          kind: "PRICE_INCREASE",
          subscriptionId: "sub-1",
          subscriptionName: "Música",
          date: "2026-12-15",
          currency: "DOP",
          amount: "1000.00",
          previousAmount: "800.00",
          expectedAmount: null,
          percent: 25,
          daysUntil: null,
        },
      ]
    )
    queryClient.setQueryData(
      [...FINANCE_SUBSCRIPTIONS_QUERY_KEY, "detail", "sub-1"],
      {
        id: "sub-1",
        name: "Música",
        normalizedKey: "MUSICA",
        domain: null,
        logoUrl: null,
        amount: "1000.00",
        currency: "DOP",
        billingCycle: "MONTHLY",
        billingInterval: 1,
        anchorDate: "2026-01-15",
        nextBillingDate: "2026-12-15",
        trialEndsAt: null,
        status: "ACTIVE",
        pausedAt: null,
        cancelledAt: null,
        reminderDaysBefore: 5,
        lastRemindedFor: null,
        lastChargeMismatch: false,
        lastPaymentAmount: null,
        cardId: null,
        cardName: null,
        accountId: null,
        accountName: null,
        categoryId: null,
        category: null,
        paymentMethod: null,
        manageUrl: null,
        notes: null,
        sourcePatternId: null,
        monthlyEquivalent: "1000.00",
        annualEquivalent: "12000.00",
        daysUntil: 0,
        createdAt: "2026-01-15T12:00:00.000Z",
        updatedAt: "2026-12-15T12:00:00.000Z",
      }
    )

    await dom.render(
      createElement(
        TestNextRouter,
        { initialPath: "/finance/subscriptions" },
        createElement(
          QueryClientProvider,
          { client: queryClient },
          createElement(sheet.AlertsSheet, {
            open: true,
            onOpenChange: () => {},
            isEnabled: true,
            display: DISPLAY,
            today: new Date("2026-12-15T12:00:00"),
            windowDays: 7,
          })
        )
      )
    )

    assert.match(document.body.textContent ?? "", /Música/)
    const footer = document.querySelector<HTMLElement>(
      "[data-slot='drawer-footer']"
    )
    assert.ok(footer, "falta el pie de la hoja")
    const markAll = Array.from(footer.querySelectorAll("button")).find(
      (button) => (button.textContent ?? "").includes("Marcar vistas")
    )
    assert.ok(markAll, "falta Marcar vistas en el pie")
    assert.equal(markAll.disabled, false)
    assert.equal(
      document.querySelector('button[aria-label="Opciones de las alertas"]'),
      null
    )
  })
})
