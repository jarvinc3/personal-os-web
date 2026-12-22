import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, createElement } from "react"

import type { FinanceMerchant } from "@/src/modules/finance/shared/types/entities.types"
import type { UserProfile } from "@/src/modules/settings/types/profile.types"
import {
  HeaderProvider,
  useHeaderContext,
} from "@/src/shared/context/header-context"
import { TabBarVisibilityProvider } from "@/src/shared/context/tab-bar-context"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { TestNextRouter } from "@/src/shared/lib/fixtures/test-next-router"
import { useAppStore } from "@/src/shared/store/app-store"

type MerchantsScreenComponent =
  (typeof import("@/src/modules/finance/merchants/screens/merchants-screen"))["MerchantsScreen"]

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

const EXISTING: FinanceMerchant = {
  id: "merchant-1",
  name: "Peluquería",
  kind: "MERCHANT",
  normalizedKey: "peluqueria",
  aliases: [],
  categoryId: null,
  categorySource: null,
  domain: null,
  logoUrl: null,
  createdAt: "2026-12-21T12:00:00.000Z",
  monthSpend: "0.00",
  monthMovements: 0,
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify({ data: body }), {
    status,
    headers: { "Content-Type": "application/json" },
  })
}

let dom: Awaited<ReturnType<typeof installTestDom>>
let MerchantsScreen: MerchantsScreenComponent
let supabase: ReturnType<
  (typeof import("@/src/config/supabase/client"))["getSupabaseBrowserClient"]
>
let originalFetch: typeof fetch
let merchants: FinanceMerchant[] = []
let postedBodies: Record<string, unknown>[] = []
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
  ;({ MerchantsScreen } =
    await import("@/src/modules/finance/merchants/screens/merchants-screen"))
  const { getSupabaseBrowserClient } =
    await import("@/src/config/supabase/client")
  supabase = getSupabaseBrowserClient()
})

beforeEach(async () => {
  merchants = [EXISTING]
  postedBodies = []
  navigations = []
  globalThis.fetch = ((request: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(request))
    if (url.pathname.endsWith("/users/me")) {
      return Promise.resolve(jsonResponse(PROFILE))
    }
    if (url.pathname.endsWith("/finance/categories")) {
      return Promise.resolve(jsonResponse([]))
    }
    if (url.pathname.endsWith("/finance/merchants")) {
      if (init?.method === "POST") {
        const body = JSON.parse(String(init.body ?? "{}")) as Record<
          string,
          unknown
        >
        postedBodies.push(body)
        const created: FinanceMerchant = {
          ...EXISTING,
          id: "merchant-new",
          name: String(body.name),
          normalizedKey: String(body.name).toLowerCase(),
        }
        merchants = [created, ...merchants]
        return Promise.resolve(jsonResponse(created, 201))
      }
      return Promise.resolve(
        jsonResponse({
          items: merchants,
          nextCursor: null,
          hasMore: false,
        })
      )
    }
    return Promise.resolve(jsonResponse([]))
  }) as typeof fetch
  await dom.render(null)
})

after(async () => {
  await supabase.auth.dispose()
  globalThis.fetch = originalFetch
  await dom?.cleanup()
})

function HeaderTitleProbe() {
  const { config } = useHeaderContext()
  return createElement("output", { "data-test": "page-title" }, config.title)
}

function renderScreen(): Promise<void> {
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
            {
              initialPath: "/finance/merchants",
              onNavigate: (url) => navigations.push(url),
            },
            createElement(MerchantsScreen)
          )
        )
      )
    )
  )
}

function findButton(text: string): HTMLButtonElement | undefined {
  return Array.from(
    document.querySelectorAll<HTMLButtonElement>("button")
  ).find((button) => (button.textContent ?? "").includes(text))
}

function writeInput(input: HTMLInputElement, value: string): void {
  const setter = Object.getOwnPropertyDescriptor(
    window.HTMLInputElement.prototype,
    "value"
  )?.set
  assert.ok(setter, "falta el setter de valor del input")
  setter.call(input, value)
  input.dispatchEvent(new window.Event("input", { bubbles: true }))
}

describe("MerchantsScreen", () => {
  it("muestra Nuevo comercio y crea uno refrescando la lista", async () => {
    await renderScreen()
    await dom.waitForScreen(() => {
      assert.match(dom.container.textContent ?? "", /Peluquería/)
      assert.equal(
        document.querySelector('[data-test="page-title"]')?.textContent,
        "Comercios"
      )
    })
    const createButton = findButton("Nuevo comercio")
    assert.ok(createButton, "falta el botón Nuevo comercio")
    assert.ok(createButton.querySelector(".lucide-plus"))

    await act(async () => {
      createButton.click()
    })
    assert.ok(
      navigations.some((url) => url.includes("sheet=merchant-create-sheet")),
      "debe abrir la hoja de creación por URL"
    )
    await dom.waitForScreen(() => {
      assert.ok(document.querySelector("#merchant-name"))
    })

    const nameInput = document.querySelector<HTMLInputElement>("#merchant-name")
    assert.ok(nameInput)
    await act(async () => {
      writeInput(nameInput, "Colmado Nuevo")
    })
    const saveButton = findButton("Guardar")
    assert.ok(saveButton)
    await act(async () => {
      saveButton.click()
    })
    await dom.waitForScreen(() => {
      assert.equal(postedBodies.length, 1)
      assert.ok(
        document.querySelector('a[href="/finance/merchants/merchant-new"]')
      )
    })
    assert.equal(postedBodies[0]?.name, "Colmado Nuevo")
    assert.match(dom.container.textContent ?? "", /Colmado Nuevo/)
  })
})
