import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, createElement } from "react"

import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceSavingsGoal } from "@/src/modules/finance/shared/types/entities.types"
import type * as ChoiceHostModule from "@/src/modules/finance/transactions/components/transfer-goal/transfer-goal-choice-host"
import type * as ChoiceStoreModule from "@/src/modules/finance/transactions/hooks/transfer/use-transfer-goal-choice-store"
import type { UserProfile } from "@/src/modules/settings/types/profile.types"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { TestNextRouter } from "@/src/shared/lib/fixtures/test-next-router"
import { useAppStore } from "@/src/shared/store/app-store"

type TransferGoalChoiceHostComponent =
  (typeof ChoiceHostModule)["TransferGoalChoiceHost"]
type TransferGoalChoiceStore =
  (typeof ChoiceStoreModule)["useTransferGoalChoiceStore"]

const PROFILE: UserProfile = {
  id: "user-1",
  email: "user@example.com",
  fullName: "User",
  avatarUrl: null,
  timezone: "America/Santo_Domingo",
  locale: "es-DO",
  preferences: null,
  lastSeenReleaseVersion: null,
  userModules: [],
  createdAt: "2026-10-01T00:00:00.000Z",
  updatedAt: "2026-10-01T00:00:00.000Z",
}

const display: FinanceMoneyDisplay = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "es-DO",
}

function goal(
  id: string,
  name: string,
  overrides: Partial<FinanceSavingsGoal> = {}
): FinanceSavingsGoal {
  return {
    id,
    name,
    description: null,
    targetAmount: "1000.00",
    currentAmount: "100.00",
    currency: "DOP",
    targetDate: null,
    accountId: "acc-1",
    mode: "EARMARK",
    spendReducesProgress: false,
    isCompleted: false,
    completedAt: null,
    ...overrides,
  }
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify({ data: body }), {
    status,
    headers: { "Content-Type": "application/json" },
  })
}

let dom: Awaited<ReturnType<typeof installTestDom>>
let TransferGoalChoiceHost: TransferGoalChoiceHostComponent
let useTransferGoalChoiceStore: TransferGoalChoiceStore
let supabase: ReturnType<
  (typeof import("@/src/config/supabase/client"))["getSupabaseBrowserClient"]
>
let originalFetch: typeof fetch
let requests: { method: string; path: string; body: unknown }[] = []
let navigations: string[] = []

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
  ;({ TransferGoalChoiceHost } =
    await import("@/src/modules/finance/transactions/components/transfer-goal/transfer-goal-choice-host"))
  ;({ useTransferGoalChoiceStore } =
    await import("@/src/modules/finance/transactions/hooks/transfer/use-transfer-goal-choice-store"))
  const { getSupabaseBrowserClient } =
    await import("@/src/config/supabase/client")
  supabase = getSupabaseBrowserClient()
})

beforeEach(async () => {
  await dom.render(null)
  requests = []
  navigations = []
  useTransferGoalChoiceStore.setState({ request: null, requestId: 0 })
  globalThis.fetch = ((request: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(request))
    requests.push({
      method: init?.method ?? "GET",
      path: url.pathname,
      body: init?.body,
    })
    if (url.pathname.endsWith("/finance/savings-goals")) {
      return Promise.resolve(
        jsonResponse({
          items: [
            goal("goal-1", "Viaje"),
            goal("goal-2", "Auto"),
            goal("goal-3", "Fondo de emergencia"),
            goal("goal-4", "No sugerida"),
          ],
          nextCursor: null,
          hasMore: false,
        })
      )
    }
    if (url.pathname.endsWith("/allocations")) {
      return Promise.resolve(
        jsonResponse({
          id: "contribution-1",
          goalId: "goal-3",
          amount: "125.50",
          contributedAt: "2026-12-28T14:30:00.000Z",
          kind: "CONTRIBUTION",
          accountId: null,
          destinationAccountId: null,
          transactionId: null,
          notes: null,
          createdAt: "2026-12-28T14:30:00.000Z",
        })
      )
    }
    return Promise.resolve(jsonResponse([]))
  }) as typeof fetch
})

after(async () => {
  await supabase.auth.dispose()
  globalThis.fetch = originalFetch
  await dom?.cleanup()
})

function findButton(text: string): HTMLButtonElement | undefined {
  return Array.from(
    document.querySelectorAll<HTMLButtonElement>("button")
  ).find((button) => button.textContent?.includes(text))
}

function renderHost(): Promise<void> {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  return dom.render(
    createElement(
      QueryClientProvider,
      { client: queryClient },
      createElement(
        TestNextRouter,
        {
          initialPath: "/finance/transactions",
          onNavigate: (url) => navigations.push(url),
        },
        createElement(TransferGoalChoiceHost)
      )
    )
  )
}

function requestChoice(): void {
  useTransferGoalChoiceStore.getState().requestChoice({
    goalIds: ["goal-3", "goal-1"],
    transferGroupId: "tg-1",
    payment: { amount: "125.50", transactionDate: "2026-12-28T10:30" },
    display,
  })
}

describe("TransferGoalChoiceHost", () => {
  it("abre la hoja en la URL, muestra solo las metas sugeridas en orden y registra el aporte", async () => {
    await renderHost()
    await act(async () => {
      requestChoice()
    })

    await dom.waitForScreen(() => {
      const text = document.body.textContent ?? ""
      assert.match(text, /Elegir meta/)
      assert.ok(text.indexOf("Fondo de emergencia") >= 0)
      assert.ok(text.indexOf("Fondo de emergencia") < text.indexOf("Viaje"))
      assert.doesNotMatch(text, /Auto/)
      assert.doesNotMatch(text, /No sugerida/)
    })
    assert.ok(
      navigations.some((url) =>
        url.includes("sheet=transfer-goal-choice-sheet")
      )
    )

    await act(async () => {
      findButton("Viaje")?.click()
    })

    await dom.waitForScreen(() => {
      assert.ok(
        requests.some(
          (request) =>
            request.method === "POST" &&
            request.path.endsWith("/finance/savings-goals/goal-1/allocations")
        )
      )
    })
    const allocation = requests.find(
      (request) =>
        request.method === "POST" &&
        request.path.endsWith("/finance/savings-goals/goal-1/allocations")
    )
    assert.deepEqual(JSON.parse(String(allocation?.body)), {
      amount: 125.5,
      kind: "CONTRIBUTION",
      date: "2026-12-28",
      fromTransferGroupId: "tg-1",
    })
    await dom.waitForScreen(() => {
      assert.doesNotMatch(document.body.textContent ?? "", /Elegir meta/)
    })
  })

  it("no registra aporte si solo se cancela la hoja", async () => {
    await renderHost()
    await act(async () => {
      requestChoice()
    })

    await dom.waitForScreen(() => {
      assert.ok(findButton("Cancelar"))
    })
    await act(async () => {
      findButton("Cancelar")?.click()
    })

    assert.equal(
      requests.some((request) => request.method === "POST"),
      false
    )
  })
})
