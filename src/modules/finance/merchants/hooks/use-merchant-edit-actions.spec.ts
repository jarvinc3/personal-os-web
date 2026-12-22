import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, createElement } from "react"
import { useForm } from "react-hook-form"

import { CATALOG_NONE } from "@/src/modules/finance/shared/constants/catalog"
import type { FinanceMerchant } from "@/src/modules/finance/shared/types/entities.types"
import { useMerchantEditActions } from "@/src/modules/finance/merchants/hooks/use-merchant-edit-actions"
import type { MerchantFormValues } from "@/src/modules/finance/merchants/lib/merchant-form"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

let dom: Awaited<ReturnType<typeof installTestDom>>
let supabase: ReturnType<
  (typeof import("@/src/config/supabase/client"))["getSupabaseBrowserClient"]
>
let originalFetch: typeof fetch
let requests: { method: string; path: string; body: unknown }[] = []
let logoStatus = 200

const CREATED: FinanceMerchant = {
  id: "merchant-new",
  name: "Colmado",
  kind: "MERCHANT",
  normalizedKey: "colmado",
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
  const { getSupabaseBrowserClient } =
    await import("@/src/config/supabase/client")
  supabase = getSupabaseBrowserClient()
})

beforeEach(async () => {
  requests = []
  logoStatus = 200
  globalThis.fetch = ((request: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(request))
    requests.push({
      method: init?.method ?? "GET",
      path: url.pathname,
      body: init?.body,
    })
    if (url.pathname.endsWith("/logo")) {
      if (logoStatus !== 200) {
        return Promise.resolve(
          new Response(JSON.stringify({ message: "Logo inválido" }), {
            status: logoStatus,
            headers: { "Content-Type": "application/json" },
          })
        )
      }
      return Promise.resolve(
        jsonResponse({ ...CREATED, logoUrl: "https://cdn.example/logo.png" })
      )
    }
    if (url.pathname.endsWith("/finance/merchants")) {
      return Promise.resolve(jsonResponse(CREATED, 201))
    }
    return Promise.resolve(jsonResponse(null))
  }) as typeof fetch
  await dom.render(null)
})

after(async () => {
  await supabase.auth.dispose()
  globalThis.fetch = originalFetch
  await dom?.cleanup()
})

function SubmitProbe({
  isCreate,
  pendingLogoFile,
  merchant = null,
  onCreated,
  onOpenChange,
}: {
  isCreate: boolean
  pendingLogoFile: File | null
  merchant?: FinanceMerchant | null
  onCreated: (merchant: FinanceMerchant) => void
  onOpenChange: (open: boolean) => void
}) {
  const { handleSubmit, setValue } = useForm<MerchantFormValues>({
    defaultValues: {
      name: "Colmado",
      categoryId: CATALOG_NONE,
      aliases: [],
      domain: undefined,
      removeLogo: false,
    },
  })
  const actions = useMerchantEditActions({
    merchant,
    isCreate,
    kind: "MERCHANT",
    onCreated,
    onOpenChange,
    handleSubmit,
    setValue,
    setConflictMerchantId: () => {},
    pendingLogoFile,
  })
  return createElement(
    "button",
    { type: "button", onClick: actions.onSubmit },
    "Enviar"
  )
}

async function submit(input: {
  isCreate: boolean
  pendingLogoFile: File | null
  merchant?: FinanceMerchant | null
}): Promise<{
  created: FinanceMerchant[]
  openChanges: boolean[]
}> {
  const created: FinanceMerchant[] = []
  const openChanges: boolean[] = []
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  })
  await dom.render(
    createElement(
      QueryClientProvider,
      { client: queryClient },
      createElement(SubmitProbe, {
        isCreate: input.isCreate,
        pendingLogoFile: input.pendingLogoFile,
        merchant: input.merchant,
        onCreated: (merchant) => created.push(merchant),
        onOpenChange: (open) => openChanges.push(open),
      })
    )
  )
  const button = dom.container.querySelector("button")
  assert.ok(button)
  await act(async () => {
    button.click()
  })
  await dom.waitForScreen(() => {
    assert.ok(openChanges.length > 0 || created.length > 0)
  })
  return { created, openChanges }
}

describe("useMerchantEditActions", () => {
  it("al crear sin logo solo crea el comercio", async () => {
    const result = await submit({ isCreate: true, pendingLogoFile: null })

    assert.equal(requests.length, 1)
    assert.equal(requests[0]?.method, "POST")
    assert.match(requests[0]?.path ?? "", /\/finance\/merchants$/)
    assert.equal(result.created[0]?.id, "merchant-new")
    assert.deepEqual(result.openChanges, [false])
  })

  it("al crear con logo difiere la subida al comercio recién creado", async () => {
    const logo = new File(["x"], "logo.png", { type: "image/png" })
    const result = await submit({ isCreate: true, pendingLogoFile: logo })

    assert.equal(requests.length, 2)
    assert.equal(requests[0]?.method, "POST")
    assert.match(requests[0]?.path ?? "", /\/finance\/merchants$/)
    assert.match(
      requests[1]?.path ?? "",
      /\/finance\/merchants\/merchant-new\/logo$/
    )
    assert.ok(requests[1]?.body instanceof FormData)
    assert.equal(
      (requests[1]?.body as FormData).get("file") instanceof File,
      true
    )
    assert.equal(result.created[0]?.id, "merchant-new")
    assert.equal(result.created[0]?.logoUrl, "https://cdn.example/logo.png")
    assert.deepEqual(result.openChanges, [false])
  })

  it("si falla el logo, conserva el comercio creado y cierra", async () => {
    logoStatus = 400
    const logo = new File(["x"], "logo.png", { type: "image/png" })
    const result = await submit({ isCreate: true, pendingLogoFile: logo })

    assert.equal(requests.length, 2)
    assert.equal(result.created.length, 1)
    assert.equal(result.created[0]?.id, "merchant-new")
    assert.equal(result.created[0]?.logoUrl, null)
    assert.deepEqual(result.openChanges, [false])
  })
})
