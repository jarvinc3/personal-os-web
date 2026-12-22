import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, createElement } from "react"

import type { CreateMerchantBody } from "@/src/modules/finance/shared/hooks/accounts/use-merchants"
import type { FinanceMerchant } from "@/src/modules/finance/shared/types/entities.types"
import { TestNextRouter } from "@/src/shared/lib/fixtures/test-next-router"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

type EditSheetModule =
  typeof import("@/src/modules/finance/merchants/components/merchant-edit-sheet")

let dom: Awaited<ReturnType<typeof installTestDom>>
let editSheet: EditSheetModule
let supabase: ReturnType<
  (typeof import("@/src/config/supabase/client"))["getSupabaseBrowserClient"]
>
let originalFetch: typeof fetch
let postedBodies: CreateMerchantBody[] = []
let logoRequests: string[] = []
let merchants: FinanceMerchant[] = []

const CATEGORIES = [
  {
    id: "cat-expense",
    name: "Comida",
    icon: "utensils",
    color: "#22C55E",
    parentId: null,
    isSystem: false,
    type: "EXPENSE" as const,
    createdAt: "2026-12-01T12:00:00.000Z",
  },
  {
    id: "cat-income",
    name: "Salario",
    icon: "wallet",
    color: "#16A34A",
    parentId: null,
    isSystem: false,
    type: "INCOME" as const,
    createdAt: "2026-12-01T12:00:00.000Z",
  },
]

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
  URL.createObjectURL = () => "blob:preview"
  URL.revokeObjectURL = () => {}
  originalFetch = globalThis.fetch
  editSheet =
    await import("@/src/modules/finance/merchants/components/merchant-edit-sheet")
  const { getSupabaseBrowserClient } =
    await import("@/src/config/supabase/client")
  supabase = getSupabaseBrowserClient()
})

beforeEach(async () => {
  postedBodies = []
  logoRequests = []
  merchants = []
  globalThis.fetch = ((request: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(request))
    if (url.pathname.endsWith("/finance/categories")) {
      return Promise.resolve(jsonResponse(CATEGORIES))
    }
    if (url.pathname.endsWith("/finance/merchants")) {
      if (init?.method === "POST") {
        const body = JSON.parse(String(init.body ?? "{}")) as CreateMerchantBody
        postedBodies.push(body)
        const created: FinanceMerchant = {
          ...CREATED,
          name: body.name,
          kind: body.kind ?? "MERCHANT",
          categoryId: body.categoryId,
          aliases: body.aliases,
          domain: body.domain ?? null,
        }
        merchants = [created]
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
    if (url.pathname.endsWith("/logo")) {
      logoRequests.push(url.pathname)
      return Promise.resolve(jsonResponse(CREATED))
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

async function renderSheet(input: {
  mode?: "edit" | "create"
  kind?: "MERCHANT" | "ORIGIN"
  merchant?: FinanceMerchant | null
  categoryPicker?: "route" | "local"
  onCreated?: (merchant: FinanceMerchant) => void
  onOpenChange?: (open: boolean) => void
  onNavigate?: (url: string) => void
}): Promise<void> {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  await dom.render(
    createElement(
      QueryClientProvider,
      { client: queryClient },
      createElement(
        TestNextRouter,
        { initialPath: "/finance/merchants", onNavigate: input.onNavigate },
        createElement(editSheet.MerchantEditSheet, {
          open: true,
          onOpenChange: input.onOpenChange ?? (() => {}),
          merchant: input.merchant ?? null,
          mode: input.mode ?? "create",
          kind: input.kind ?? "MERCHANT",
          categoryPicker: input.categoryPicker ?? "local",
          onCreated: input.onCreated,
        })
      )
    )
  )
}

function previewText(): string {
  const preview = document.querySelector('[data-slot="merchant-form-preview"]')
  assert.ok(preview, "falta la card preview del comercio")
  return preview.textContent ?? ""
}

describe("MerchantEditSheet", () => {
  it("en creación de origen muestra preview viva, dos secciones y copy sin banco ni comercio", async () => {
    await renderSheet({ kind: "ORIGIN", categoryPicker: "local" })
    await dom.waitForScreen(() => {
      assert.ok(document.querySelector("#merchant-name"))
    })
    const text = document.body.textContent ?? ""
    assert.match(previewText(), /Nuevo origen/)
    assert.match(text, /Datos del origen/)
    assert.match(text, /Categoría/)
    assert.doesNotMatch(text, /El logo propio se añade después/)
    assert.doesNotMatch(text, /Sin nombres alternativos/)
    assert.doesNotMatch(text, /banco/i)
    assert.doesNotMatch(text, /comercio/i)
    assert.match(text, /Logo propio/)
    assert.ok(document.querySelector('input[type="file"]'))
    const brandSearch = document.querySelector<HTMLInputElement>(
      'input[aria-label="Buscar marca o entidad"]'
    )
    assert.ok(brandSearch)
    assert.equal(brandSearch.placeholder, "Buscar marca o entidad")
    const aliasInput =
      document.querySelector<HTMLInputElement>("#merchant-alias")
    assert.ok(aliasInput)
    assert.equal(aliasInput.placeholder, "Como aparece en el origen")

    const nameInput = document.querySelector<HTMLInputElement>("#merchant-name")
    assert.ok(nameInput)
    await act(async () => {
      writeInput(nameInput, "Deuda Juan")
    })
    assert.match(previewText(), /Deuda Juan/)
  })

  it("crea un comercio sin logo con la categoría elegida y refresca la lista", async () => {
    const created: FinanceMerchant[] = []
    const openChanges: boolean[] = []
    const navigations: string[] = []
    await renderSheet({
      kind: "MERCHANT",
      categoryPicker: "local",
      onCreated: (merchant) => created.push(merchant),
      onOpenChange: (open) => openChanges.push(open),
      onNavigate: (url) => navigations.push(url),
    })
    await dom.waitForScreen(() => {
      assert.ok(document.querySelector("#merchant-name"))
    })
    assert.match(previewText(), /Nuevo comercio/)

    const nameInput = document.querySelector<HTMLInputElement>("#merchant-name")
    assert.ok(nameInput)
    await act(async () => {
      writeInput(nameInput, "Colmado")
    })
    assert.match(previewText(), /Colmado/)

    const aliasInput =
      document.querySelector<HTMLInputElement>("#merchant-alias")
    assert.ok(aliasInput)
    await act(async () => {
      writeInput(aliasInput, "Colmao")
    })
    const addAlias = findButton("Agregar nombre")
    assert.ok(addAlias)
    await act(async () => {
      addAlias.click()
    })
    assert.match(previewText(), /También: Colmao/)

    const categoryTrigger = findButton("Sin categoría")
    assert.ok(categoryTrigger)
    await act(async () => {
      categoryTrigger.click()
    })
    await dom.waitForScreen(() => {
      assert.match(document.body.textContent ?? "", /Comida/)
    })
    assert.doesNotMatch(document.body.textContent ?? "", /Salario/)
    assert.deepEqual(navigations, [])
    const categoryOption = Array.from(
      document.querySelectorAll<HTMLButtonElement>("button")
    ).find((button) => (button.textContent ?? "").includes("Comida"))
    assert.ok(categoryOption, "falta la opción de categoría Comida")
    await act(async () => {
      categoryOption.click()
    })
    await dom.waitForScreen(() => {
      assert.match(previewText(), /Comida/)
    })

    const saveButton = findButton("Guardar")
    assert.ok(saveButton)
    await act(async () => {
      saveButton.click()
    })
    await dom.waitForScreen(() => {
      assert.equal(created.length, 1)
    })
    assert.equal(postedBodies.length, 1)
    assert.equal(postedBodies[0]?.name, "Colmado")
    assert.equal(postedBodies[0]?.kind, "MERCHANT")
    assert.equal(postedBodies[0]?.categoryId, "cat-expense")
    assert.deepEqual(postedBodies[0]?.aliases, ["Colmao"])
    assert.deepEqual(logoRequests, [])
    assert.deepEqual(openChanges, [false])
  })

  it("abre la categoría de un origen en la pestaña de ingresos sin escribir en la URL", async () => {
    const navigations: string[] = []
    await renderSheet({
      kind: "ORIGIN",
      categoryPicker: "local",
      onNavigate: (url) => navigations.push(url),
    })
    await dom.waitForScreen(() => {
      assert.ok(document.querySelector("#merchant-name"))
    })
    const categoryTrigger = findButton("Sin categoría")
    assert.ok(categoryTrigger)
    await act(async () => {
      categoryTrigger.click()
    })
    await dom.waitForScreen(() => {
      assert.match(document.body.textContent ?? "", /Salario/)
    })
    assert.doesNotMatch(document.body.textContent ?? "", /Comida/)
    assert.deepEqual(navigations, [])
  })
})
