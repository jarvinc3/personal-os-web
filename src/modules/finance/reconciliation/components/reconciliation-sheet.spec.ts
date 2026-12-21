import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, createElement } from "react"

import type { ReconciliationSheetTarget } from "@/src/modules/finance/reconciliation/lib/reconciliation-target"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { TestNextRouter } from "@/src/shared/lib/fixtures/test-next-router"

type SheetModule =
  typeof import("@/src/modules/finance/reconciliation/components/reconciliation-sheet")

const DISPLAY: FinanceMoneyDisplay = {
  currency: "USD",
  showCents: true,
  compactNumbers: false,
  locale: "es-DO",
}

const USD_BALANCE = { currency: "USD", balance: "251.09" }
const DOP_BALANCE = { currency: "DOP", balance: "5100.00" }

const DOP_TARGET: ReconciliationSheetTarget = {
  kind: "card",
  id: "card-1",
  currency: "DOP",
  name: "Visa Premia",
  balance: DOP_BALANCE.balance,
}

let dom: Awaited<ReturnType<typeof installTestDom>>
let sheet: SheetModule
let originalFetch: typeof fetch
let supabase: ReturnType<
  (typeof import("@/src/config/supabase/client"))["getSupabaseBrowserClient"]
>

before(async () => {
  dom = await installTestDom()
  originalFetch = globalThis.fetch
  sheet =
    await import("@/src/modules/finance/reconciliation/components/reconciliation-sheet")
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
  await dom.render(null)
})

function jsonResponse(body: unknown): Response {
  return new Response(JSON.stringify({ data: body }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  })
}

function previewBalance(body: {
  accountId?: string
  currency?: string
}): string {
  if (body.accountId) {
    return "1000.00"
  }
  if (body.currency === "DOP") {
    return "5100.00"
  }
  return "251.09"
}

function stubPreviewApi(): void {
  globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(input))
    if (!url.pathname.endsWith("/finance/reconciliations/preview")) {
      return Promise.resolve(jsonResponse(null))
    }
    const body = JSON.parse(String(init?.body ?? "{}")) as {
      accountId?: string
      cardId?: string
      currency?: string
      realBalance?: number
    }
    const appBalance = previewBalance(body)
    return Promise.resolve(
      jsonResponse({
        accountId: body.accountId ?? null,
        cardId: body.cardId ?? null,
        currency: body.currency ?? "DOP",
        name: body.accountId ? "Ahorros" : "Visa Premia",
        appBalance,
        realBalance: String(body.realBalance ?? 0),
        difference: "0.00",
        suggestedAdjustments: [],
      })
    )
  }) as typeof fetch
}

async function renderSheet({
  target,
  balances,
}: {
  target: ReconciliationSheetTarget
  balances?: readonly { currency: string; balance: string }[]
}): Promise<void> {
  stubPreviewApi()
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  await dom.render(
    createElement(
      QueryClientProvider,
      { client: queryClient },
      createElement(
        TestNextRouter,
        {
          initialPath:
            "/finance/institutions/inst-1/cards/card-1?sheet=card-reconciliation-sheet",
        },
        createElement(sheet.ReconciliationSheet, {
          open: true,
          onOpenChange: () => {},
          target,
          balances,
          display: DISPLAY,
          helpSheetKey: FINANCE_SHEET_KEYS.cardReconciliation,
        })
      )
    )
  )
}

function appBalanceText(): string {
  const line = Array.from(document.querySelectorAll("p")).find((element) =>
    (element.textContent ?? "").includes("Saldo en la app")
  )
  return line?.textContent ?? ""
}

function buttonWithText(text: string): HTMLButtonElement | null {
  return (
    Array.from(document.querySelectorAll<HTMLButtonElement>("button")).find(
      (button) => (button.textContent ?? "").includes(text)
    ) ?? null
  )
}

function amountInput(): HTMLInputElement | null {
  return document.querySelector<HTMLInputElement>('input[inputmode="decimal"]')
}

describe("ReconciliationSheet", () => {
  it("opens on the pending currency and shows its app balance", async () => {
    await renderSheet({
      target: DOP_TARGET,
      balances: [USD_BALANCE, DOP_BALANCE],
    })

    await dom.waitForScreen(() => {
      assert.match(appBalanceText(), /DOP/)
      assert.match(appBalanceText(), /5,100/)
    })
    assert.match(document.body.textContent ?? "", /Monedas/)
    assert.ok(buttonWithText("USD"), "falta el saldo USD en el selector")
    assert.equal(buttonWithText("DOP")?.getAttribute("aria-pressed"), "true")
  })

  it("does not show a currency selector for a single-currency card", async () => {
    await renderSheet({
      target: { ...DOP_TARGET, currency: "USD", balance: USD_BALANCE.balance },
      balances: [USD_BALANCE],
    })

    await dom.waitForScreen(() => {
      assert.match(appBalanceText(), /USD/)
      assert.match(appBalanceText(), /251/)
    })
    assert.equal(document.body.textContent?.includes("Monedas"), false)
  })

  it("does not show a currency selector for an account", async () => {
    await renderSheet({
      target: {
        kind: "account",
        id: "account-1",
        currency: "DOP",
        name: "Ahorros",
        balance: "1000.00",
      },
    })

    await dom.waitForScreen(() => {
      assert.match(appBalanceText(), /DOP/)
      assert.match(appBalanceText(), /1,000/)
    })
    assert.equal(document.body.textContent?.includes("Monedas"), false)
  })

  it("updates the app balance and resets the form when another currency is chosen", async () => {
    await renderSheet({
      target: DOP_TARGET,
      balances: [USD_BALANCE, DOP_BALANCE],
    })
    await dom.waitForScreen(() => {
      assert.match(appBalanceText(), /5,100/)
      assert.equal(amountInput()?.value, "5,100.00")
    })

    const usdOption = buttonWithText("USD")
    assert.ok(usdOption, "falta la opción USD en el selector")
    await act(async () => {
      usdOption.click()
    })
    await dom.waitForScreen(() => {
      assert.match(appBalanceText(), /USD/)
      assert.match(appBalanceText(), /251/)
      assert.equal(amountInput()?.value, "251.09")
    })
  })
})
