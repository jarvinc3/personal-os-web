import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { createElement } from "react"

import type {
  FinanceAccount,
  FinanceCard,
  FinanceTransaction,
} from "@/src/modules/finance/shared/types/entities.types"
import type { UserProfile } from "@/src/modules/settings/types/profile.types"
import {
  HeaderProvider,
  useHeaderContext,
} from "@/src/shared/context/header-context"
import { TabBarVisibilityProvider } from "@/src/shared/context/tab-bar-context"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { TestNextRouter } from "@/src/shared/lib/fixtures/test-next-router"
import { useAppStore } from "@/src/shared/store/app-store"

type TransactionDetailScreenComponent =
  (typeof import("@/src/modules/finance/transactions/screens/transaction-detail-screen"))["TransactionDetailScreen"]

type FetchStub = (
  input: RequestInfo | URL,
  init?: RequestInit
) => Response | Promise<Response>

const TRANSACTION_ID = "tx-1"

const PROFILE: UserProfile = {
  id: "user-1",
  email: "user@example.com",
  fullName: "User",
  avatarUrl: null,
  timezone: "America/Santo_Domingo",
  locale: "es-DO",
  preferences: null,
  lastSeenReleaseVersion: null,
  userModules: [
    {
      slug: "finance",
      isEnabled: true,
      config: {},
      enabledAt: "2026-10-01T00:00:00.000Z",
    },
  ],
  createdAt: "2026-10-01T00:00:00.000Z",
  updatedAt: "2026-10-01T00:00:00.000Z",
}

const ACCOUNT: FinanceAccount = {
  id: "acc-1",
  institutionId: "inst-1",
  institutionName: "Banco",
  institutionLogoUrl: null,
  name: "Ahorros",
  type: "SAVINGS",
  currency: "DOP",
  accountNumberLast4: "4821",
  balance: "1000.00",
  earmarkedAmount: "0.00",
  freeBalance: "1000.00",
  color: null,
  isActive: true,
  createdAt: "2026-10-01T00:00:00.000Z",
  updatedAt: "2026-10-01T00:00:00.000Z",
}

const CARD: FinanceCard = {
  id: "card-1",
  institutionId: "inst-1",
  institutionName: "Banco",
  institutionLogoUrl: null,
  networkLogoUrl: null,
  accountId: null,
  accountName: null,
  name: "Visa Premia",
  type: "CREDIT",
  network: "VISA",
  lastFour: "4242",
  statementClosingDay: null,
  paymentDueDay: null,
  nextStatementDate: null,
  nextPaymentDueDate: null,
  color: null,
  isActive: true,
  balances: [],
}

function transaction(
  overrides: Partial<FinanceTransaction> = {}
): FinanceTransaction {
  return {
    id: TRANSACTION_ID,
    type: "DEBIT",
    status: "CONFIRMED",
    editable: "FULL",
    amount: "10.00",
    currency: "DOP",
    ledgerAmount: "10.00",
    ledgerCurrency: "DOP",
    amountBaseCurrency: "10.00",
    exchangeRate: null,
    accountId: "acc-1",
    accountName: "Ahorros",
    cardId: "card-1",
    cardName: "Visa Premia",
    categoryId: null,
    merchant: null,
    notes: null,
    source: "MANUAL",
    transactionDate: "2026-12-16T12:00:00.000Z",
    description: "Compra de la semana",
    transferGroupId: null,
    transferToAccountId: null,
    transferToAccountName: null,
    transferToCardId: null,
    transferToCardName: null,
    ...overrides,
  }
}

function jsonResponse(body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  })
}

function apiStub(movement: FinanceTransaction): FetchStub {
  return (input) => {
    const url = String(input)
    if (url.includes("/users/me")) {
      return jsonResponse({ data: PROFILE })
    }
    if (url.includes(`/finance/transactions/${TRANSACTION_ID}`)) {
      return jsonResponse({ data: movement })
    }
    if (url.includes("/finance/accounts")) {
      return jsonResponse({
        data: { items: [ACCOUNT], nextCursor: null, hasMore: false },
      })
    }
    if (url.includes("/finance/cards")) {
      return jsonResponse({
        data: { items: [CARD], nextCursor: null, hasMore: false },
      })
    }
    // Las precargas de FinanceLayout piden catálogos que esta vista no pinta.
    return jsonResponse({ data: [] })
  }
}

let dom: Awaited<ReturnType<typeof installTestDom>>
let TransactionDetailScreen: TransactionDetailScreenComponent
let supabase: ReturnType<
  (typeof import("@/src/config/supabase/client"))["getSupabaseBrowserClient"]
>
let originalFetch: typeof fetch

before(async () => {
  dom = await installTestDom()
  originalFetch = globalThis.fetch
  useAppStore.setState({
    bootstrapped: true,
    session: { token: "token-1", userId: "user-1", expiresAt: 0 },
    user: {
      id: "user-1",
      email: "user@example.com",
      fullName: "User",
      profile: PROFILE,
    },
  })
  ;({ TransactionDetailScreen } =
    await import("@/src/modules/finance/transactions/screens/transaction-detail-screen"))
  const { getSupabaseBrowserClient } =
    await import("@/src/config/supabase/client")
  supabase = getSupabaseBrowserClient()
})

beforeEach(async () => {
  await dom.render(null)
})

after(async () => {
  await supabase.auth.dispose()
  globalThis.fetch = originalFetch
  await dom?.cleanup()
})

function HeaderTitleProbe() {
  const { config } = useHeaderContext()
  return createElement(
    "div",
    null,
    createElement("output", { "data-test": "page-title" }, config.title),
    createElement("output", { "data-test": "page-accent" }, config.accentColor)
  )
}

function renderScreen(movement: FinanceTransaction): Promise<void> {
  globalThis.fetch = (input, init) => apiStub(movement)(input, init)
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return dom.render(
    createElement(
      QueryClientProvider,
      { client: queryClient },
      createElement(
        TabBarVisibilityProvider,
        null,
        createElement(
          HeaderProvider,
          null,
          createElement(HeaderTitleProbe),
          createElement(
            TestNextRouter,
            { initialPath: `/finance/transactions/${TRANSACTION_ID}` },
            createElement(TransactionDetailScreen, {
              transactionId: TRANSACTION_ID,
            })
          )
        )
      )
    )
  )
}

describe("TransactionDetailScreen", () => {
  it("renderiza el detalle de una compra con tarjeta sin entrar en un bucle de actualizaciones", async () => {
    await renderScreen(transaction())

    await dom.waitForScreen(() => {
      assert.match(dom.container.textContent ?? "", /Compra de la semana/)
      assert.match(dom.container.textContent ?? "", /Notas/)
      assert.match(dom.container.textContent ?? "", /Sin notas/)
      assert.equal(
        document.querySelector('[data-test="page-title"]')?.textContent,
        "Gasto"
      )
      assert.equal(
        document.querySelector('[data-test="page-accent"]')?.textContent,
        "#b91c1c"
      )
      assert.ok(
        dom.container.querySelector(
          'a[href="/finance/institutions/inst-1/cards/card-1"]'
        )
      )
    })
  })

  it("pinta el encabezado de un ingreso en verde y usa Origen", async () => {
    await renderScreen(
      transaction({
        type: "CREDIT",
        amount: "100.00",
        description: "Salario",
        accountId: "acc-1",
        cardId: null,
        cardName: null,
      })
    )

    await dom.waitForScreen(() => {
      assert.match(dom.container.textContent ?? "", /Ingreso/)
      assert.match(dom.container.textContent ?? "", /Origen/)
      assert.equal(
        document.querySelector('[data-test="page-title"]')?.textContent,
        "Ingreso"
      )
      assert.equal(
        document.querySelector('[data-test="page-accent"]')?.textContent,
        "#15803d"
      )
    })
  })

  it("renderiza el detalle de una transferencia sin producto extra", async () => {
    await renderScreen(
      transaction({
        type: "TRANSFER",
        transferGroupId: "tg-1",
        cardId: null,
        cardName: null,
        transferToAccountId: "acc-2",
        transferToAccountName: "Efectivo",
        description: "Traspaso",
      })
    )

    await dom.waitForScreen(() => {
      assert.match(dom.container.textContent ?? "", /Transferencia/)
      assert.match(dom.container.textContent ?? "", /Traspaso/)
      assert.equal(
        document.querySelector('[data-test="page-title"]')?.textContent,
        "Transferencia"
      )
      assert.equal(
        document.querySelector('[data-test="page-accent"]')?.textContent,
        "#0369a1"
      )
    })
  })

  it("renderiza un pago de tarjeta como Pago de tarjeta con sus dos productos y sin Ruta", async () => {
    await renderScreen(
      transaction({
        type: "CARD_PAYMENT",
        transferGroupId: "tg-card",
        editable: "METADATA",
        cardId: null,
        cardName: null,
        transferToCardId: "card-1",
        transferToCardName: "Visa Premia",
        transferToAmount: "10.00",
        transferToCurrency: "DOP",
        description: "Pago mensual",
      })
    )

    await dom.waitForScreen(() => {
      const text = dom.container.textContent ?? ""
      assert.equal(text.match(/Ahorros → Visa Premia/g)?.length, 1)
      assert.match(text, /Pago de tarjeta/)
      assert.match(text, /Monto/)
      assert.doesNotMatch(text, /Ruta/)
      assert.doesNotMatch(text, /Monto recibido/)
      assert.ok((text.match(/Ahorros/g)?.length ?? 0) >= 2)
      assert.ok((text.match(/Visa Premia/g)?.length ?? 0) >= 2)
      assert.equal(
        document.querySelector('[data-test="page-title"]')?.textContent,
        "Pago de tarjeta"
      )
      assert.equal(
        document.querySelector('[data-test="page-accent"]')?.textContent,
        "#0369a1"
      )
    })
  })
})
