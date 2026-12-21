import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, createElement } from "react"

import type { ReconciliationSheetTarget } from "@/src/modules/finance/reconciliation/lib/reconciliation-target"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

type ValuesHook =
  (typeof import("@/src/modules/finance/reconciliation/hooks/use-reconciliation-values"))["useReconciliationValues"]

type Snapshot = {
  realBalance: string
  appBalance: string
  asOfDate: string
  previewCurrency: string | null
}

type PreviewBody = {
  currency?: string
  cardId?: string
  realBalance: number
  asOfDate: string
}

const USD_TARGET: ReconciliationSheetTarget = {
  kind: "card",
  id: "card-1",
  currency: "USD",
  name: "Visa Premia",
  balance: "251.09",
}

const DOP_TARGET: ReconciliationSheetTarget = {
  ...USD_TARGET,
  currency: "DOP",
  balance: "5100.00",
}

let dom: Awaited<ReturnType<typeof installTestDom>>
let useReconciliationValues: ValuesHook
let supabase: ReturnType<
  (typeof import("@/src/config/supabase/client"))["getSupabaseBrowserClient"]
>
let originalFetch: typeof fetch
let previewBodies: PreviewBody[] = []

before(async () => {
  dom = await installTestDom()
  originalFetch = globalThis.fetch
  const hookModule =
    await import("@/src/modules/finance/reconciliation/hooks/use-reconciliation-values")
  useReconciliationValues = hookModule.useReconciliationValues
  const { getSupabaseBrowserClient } =
    await import("@/src/config/supabase/client")
  supabase = getSupabaseBrowserClient()
})

after(async () => {
  await supabase.auth.dispose()
  globalThis.fetch = originalFetch
  await dom?.cleanup()
})

beforeEach(async () => {
  previewBodies = []
  await dom.render(null)
})

function jsonResponse(body: unknown): Response {
  return new Response(JSON.stringify({ data: body }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  })
}

function stubPreviewApi(): void {
  globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(input))
    if (!url.pathname.endsWith("/finance/reconciliations/preview")) {
      return Promise.resolve(jsonResponse(null))
    }
    const body = JSON.parse(String(init?.body ?? "{}")) as PreviewBody
    previewBodies.push(body)
    const appBalance = body.currency === "DOP" ? "5100.00" : "251.09"
    return Promise.resolve(
      jsonResponse({
        accountId: null,
        cardId: body.cardId ?? null,
        currency: body.currency ?? "USD",
        name: "Visa Premia",
        appBalance,
        realBalance: String(body.realBalance),
        difference: "0.00",
        suggestedAdjustments: [],
      })
    )
  }) as typeof fetch
}

function Probe({
  open,
  target,
}: {
  open: boolean
  target: ReconciliationSheetTarget
}) {
  const values = useReconciliationValues({ open, target })
  return createElement(
    "div",
    null,
    createElement(
      "output",
      null,
      JSON.stringify({
        realBalance: values.realBalance,
        appBalance: values.appBalance,
        asOfDate: values.asOfDate,
        previewCurrency: values.previewBody?.currency ?? null,
      } satisfies Snapshot)
    ),
    createElement(
      "button",
      {
        type: "button",
        "data-action": "balance",
        onClick: () => values.setRealBalance("999.00"),
      },
      "Cambiar saldo"
    ),
    createElement(
      "button",
      {
        type: "button",
        "data-action": "date",
        onClick: () => values.setAsOfDate("2026-01-01"),
      },
      "Cambiar fecha"
    )
  )
}

function snapshot(): Snapshot {
  const output = dom.container.querySelector("output")
  assert.ok(output?.textContent, "falta el estado del hook")
  return JSON.parse(output.textContent) as Snapshot
}

async function mountValues(
  queryClient: QueryClient,
  target: ReconciliationSheetTarget
): Promise<void> {
  await dom.render(
    createElement(
      QueryClientProvider,
      { client: queryClient },
      createElement(Probe, { open: true, target })
    )
  )
}

describe("useReconciliationValues", () => {
  it("reinicia el saldo y la fecha al cambiar la moneda y muestra el saldo nuevo", async () => {
    stubPreviewApi()
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    })
    await mountValues(queryClient, USD_TARGET)
    await dom.waitForScreen(() => {
      const current = snapshot()
      assert.equal(current.realBalance, "251.09")
      assert.equal(current.appBalance, "251.09")
      assert.equal(current.previewCurrency, "USD")
    })

    const balanceButton = dom.container.querySelector<HTMLButtonElement>(
      'button[data-action="balance"]'
    )
    const dateButton = dom.container.querySelector<HTMLButtonElement>(
      'button[data-action="date"]'
    )
    assert.ok(balanceButton && dateButton)
    await act(async () => {
      balanceButton.click()
      dateButton.click()
    })
    await dom.waitForScreen(() => {
      assert.equal(snapshot().realBalance, "999.00")
      assert.equal(snapshot().asOfDate, "2026-01-01")
    })

    await mountValues(queryClient, DOP_TARGET)
    await dom.waitForScreen(() => {
      const current = snapshot()
      assert.equal(current.realBalance, "5100.00")
      assert.equal(current.asOfDate !== "2026-01-01", true)
      assert.equal(current.appBalance, "5100.00")
      assert.equal(current.previewCurrency, "DOP")
      assert.equal(previewBodies.at(-1)?.currency, "DOP")
      assert.equal(previewBodies.at(-1)?.realBalance, 5100)
    })
  })
})
