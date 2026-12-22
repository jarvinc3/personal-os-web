import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, createElement, useState } from "react"

import type { CreateMerchantBody } from "@/src/modules/finance/shared/hooks/accounts/use-merchants"
import { buildFinanceListPath } from "@/src/modules/finance/shared/lib/query/finance-query-options.ts"
import type { FinanceMerchant } from "@/src/modules/finance/shared/types/entities.types"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { createMerchantPayload, merchantListParams } from "./use-merchants.ts"

describe("merchantListParams", () => {
  it("envía el kind del selector en el query del listado", () => {
    const params = merchantListParams({ kind: "ORIGIN", search: "Juan" })
    const path = buildFinanceListPath({
      endpoint: "/finance/merchants",
      params,
      cursor: undefined,
    })

    assert.equal(path, "/finance/merchants?limit=20&kind=ORIGIN&search=Juan")
  })

  it("mantiene el filtro de comercios para gastos", () => {
    const path = buildFinanceListPath({
      endpoint: "/finance/merchants",
      params: merchantListParams({ kind: "MERCHANT" }),
      cursor: undefined,
    })

    assert.equal(path, "/finance/merchants?limit=20&kind=MERCHANT")
  })
})

describe("createMerchantPayload", () => {
  it("conserva el kind indicado para crear un origen", () => {
    assert.equal(
      createMerchantPayload({
        name: "Deuda Juan",
        categoryId: null,
        aliases: [],
        kind: "ORIGIN",
      }).kind,
      "ORIGIN"
    )
  })

  it("usa MERCHANT cuando el llamador no indica kind", () => {
    assert.equal(
      createMerchantPayload({
        name: "Colmado",
        categoryId: null,
        aliases: [],
      }).kind,
      "MERCHANT"
    )
  })
})

let dom: Awaited<ReturnType<typeof installTestDom>>
let useCreateMerchant: (typeof import("@/src/modules/finance/shared/hooks/accounts/use-merchants"))["useCreateMerchant"]
let supabase: ReturnType<
  (typeof import("@/src/config/supabase/client"))["getSupabaseBrowserClient"]
>
let originalFetch: typeof fetch
let postedBodies: CreateMerchantBody[] = []

const CREATED: FinanceMerchant = {
  id: "merchant-1",
  name: "Deuda Juan",
  kind: "ORIGIN",
  normalizedKey: "deuda juan",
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

before(async () => {
  dom = await installTestDom()
  originalFetch = globalThis.fetch
  const hookModule =
    await import("@/src/modules/finance/shared/hooks/accounts/use-merchants")
  useCreateMerchant = hookModule.useCreateMerchant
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
  postedBodies = []
  await dom.render(null)
})

function CreateProbe({
  body,
  onCreated,
}: {
  body: CreateMerchantBody
  onCreated: (merchant: FinanceMerchant) => void
}) {
  const mutation = useCreateMerchant()
  const [createdId, setCreatedId] = useState("")
  return createElement(
    "div",
    null,
    createElement(
      "button",
      {
        type: "button",
        onClick: () => {
          void mutation.mutateAsync(body).then((merchant) => {
            setCreatedId(merchant.id)
            onCreated(merchant)
          })
        },
      },
      "Crear"
    ),
    createElement("output", null, createdId)
  )
}

async function submitCreate(
  body: CreateMerchantBody
): Promise<FinanceMerchant[]> {
  const created: FinanceMerchant[] = []
  globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(input))
    if (
      !url.pathname.endsWith("/finance/merchants") ||
      init?.method !== "POST"
    ) {
      return Promise.resolve(jsonResponse(null))
    }
    postedBodies.push(
      JSON.parse(String(init.body ?? "{}")) as CreateMerchantBody
    )
    return Promise.resolve(jsonResponse(CREATED, 201))
  }) as typeof fetch
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  await dom.render(
    createElement(
      QueryClientProvider,
      { client: queryClient },
      createElement(CreateProbe, {
        body,
        onCreated: (merchant) => created.push(merchant),
      })
    )
  )
  const button = dom.container.querySelector("button")
  assert.ok(button, "falta el botón de crear")
  await act(async () => {
    button.click()
  })
  await dom.waitForScreen(() => {
    assert.equal(
      dom.container.querySelector("output")?.textContent,
      "merchant-1"
    )
  })
  return created
}

describe("useCreateMerchant", () => {
  it("envía el kind ORIGIN al crear un origen", async () => {
    const created = await submitCreate({
      name: "Deuda Juan",
      categoryId: null,
      aliases: [],
      kind: "ORIGIN",
    })

    assert.equal(postedBodies.length, 1)
    assert.equal(postedBodies[0].kind, "ORIGIN")
    assert.equal(created[0].id, "merchant-1")
  })

  it("envía MERCHANT por defecto cuando no se indica kind", async () => {
    await submitCreate({
      name: "Colmado",
      categoryId: null,
      aliases: [],
    })

    assert.equal(postedBodies.length, 1)
    assert.equal(postedBodies[0].kind, "MERCHANT")
  })
})
