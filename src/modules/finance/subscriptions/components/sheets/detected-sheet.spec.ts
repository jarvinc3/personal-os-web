import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, createElement } from "react"

import { FINANCE_RECURRING_QUERY_KEY } from "@/src/modules/finance/shared/types/api.types"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { TestNextRouter } from "@/src/shared/lib/fixtures/test-next-router"

type DetectedSheetModule =
  typeof import("@/src/modules/finance/subscriptions/components/sheets/detected-sheet")

let sheet: DetectedSheetModule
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
    await import("@/src/modules/finance/subscriptions/components/sheets/detected-sheet")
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

describe("DetectedSheet", () => {
  it("no lleva pie y deja Bandeja completa en el menú junto a la ayuda", async () => {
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
          createElement(sheet.DetectedSheet, {
            open: true,
            onOpenChange: () => {},
            isEnabled: false,
            display: DISPLAY,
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

    const trigger = document.querySelector<HTMLButtonElement>(
      'button[aria-label="Opciones de detectados"]'
    )
    assert.ok(trigger, "falta el menú de tres puntos")
    await act(async () => {
      trigger.click()
    })
    await dom.waitForScreen(() => {
      assert.ok(menuItem("Bandeja completa"), "falta Bandeja completa")
    })
  })

  it("pinta el vacío cuando no hay patrones", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    })
    queryClient.setQueryData(
      [...FINANCE_RECURRING_QUERY_KEY, "list", "SUGGESTED"],
      {
        pages: [{ items: [], nextCursor: null, hasMore: false }],
        pageParams: [undefined],
      }
    )

    await dom.render(
      createElement(
        TestNextRouter,
        { initialPath: "/finance/subscriptions" },
        createElement(
          QueryClientProvider,
          { client: queryClient },
          createElement(sheet.DetectedSheet, {
            open: true,
            onOpenChange: () => {},
            isEnabled: false,
            display: DISPLAY,
          })
        )
      )
    )

    assert.match(document.body.textContent ?? "", /Sin cobros por confirmar/)
  })

  it("pinta los patrones detectados y el vacío de la lista", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    })
    queryClient.setQueryData(
      [...FINANCE_RECURRING_QUERY_KEY, "list", "SUGGESTED"],
      {
        pages: [
          {
            items: [
              {
                id: "pat-1",
                merchantId: null,
                merchant: "spotify",
                merchantName: "Spotify",
                logoUrl: null,
                categoryId: null,
                avgAmount: "100.00",
                currency: "DOP",
                frequency: 30,
                nextExpectedDate: "2026-12-20",
                lastSeenAt: null,
                status: "SUGGESTED",
                kind: "SUBSCRIPTION",
                confidenceScore: 0.9,
                amountTolerancePct: 10,
                monthlyEquivalent: "100.00",
                annualEquivalent: "1200.00",
                daysUntil: 5,
              },
            ],
            nextCursor: null,
            hasMore: false,
          },
        ],
        pageParams: [undefined],
      }
    )

    await dom.render(
      createElement(
        TestNextRouter,
        { initialPath: "/finance/subscriptions" },
        createElement(
          QueryClientProvider,
          { client: queryClient },
          createElement(sheet.DetectedSheet, {
            open: true,
            onOpenChange: () => {},
            isEnabled: false,
            display: DISPLAY,
          })
        )
      )
    )

    assert.match(document.body.textContent ?? "", /Spotify/)
  })
})
