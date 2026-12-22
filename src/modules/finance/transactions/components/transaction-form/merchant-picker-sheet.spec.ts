import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, createElement } from "react"

import type { CreateMerchantBody } from "@/src/modules/finance/shared/hooks/accounts/use-merchants"
import type { FinanceMerchant } from "@/src/modules/finance/shared/types/entities.types"
import { TestNextRouter } from "@/src/shared/lib/fixtures/test-next-router"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

type MerchantPickerSheetModule =
  typeof import("@/src/modules/finance/transactions/components/transaction-form/merchant-picker-sheet")
type MerchantEditSheetModule =
  typeof import("@/src/modules/finance/merchants/components/merchant-edit-sheet")

let dom: Awaited<ReturnType<typeof installTestDom>>
let pickerSheet: MerchantPickerSheetModule
let editSheet: MerchantEditSheetModule
let supabase: ReturnType<
  (typeof import("@/src/config/supabase/client"))["getSupabaseBrowserClient"]
>
let originalFetch: typeof fetch
let postedBodies: CreateMerchantBody[] = []

const DISPLAY = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "es-DO",
}

const CREATED: FinanceMerchant = {
  id: "merchant-new",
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

const MERCHANT: FinanceMerchant = {
  ...CREATED,
  id: "merchant-shop",
  name: "Peluquería",
  kind: "MERCHANT",
  normalizedKey: "peluqueria",
}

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

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify({ data: body }), {
    status,
    headers: { "Content-Type": "application/json" },
  })
}

before(async () => {
  dom = await installTestDom()
  originalFetch = globalThis.fetch
  pickerSheet =
    await import("@/src/modules/finance/transactions/components/transaction-form/merchant-picker-sheet")
  editSheet =
    await import("@/src/modules/finance/merchants/components/merchant-edit-sheet")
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

function stubApi(
  input: {
    categories?: typeof CATEGORIES
    merchants?: FinanceMerchant[]
    postStatus?: number
  } = {}
): void {
  globalThis.fetch = ((request: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(request))
    if (url.pathname.endsWith("/finance/categories")) {
      return Promise.resolve(jsonResponse(input.categories ?? []))
    }
    if (url.pathname.endsWith("/finance/merchants")) {
      if (init?.method === "POST") {
        postedBodies.push(
          JSON.parse(String(init.body ?? "{}")) as CreateMerchantBody
        )
        if (input.postStatus) {
          return Promise.resolve(
            new Response(
              JSON.stringify({ message: "Nombre repetido", code: "BAD" }),
              {
                status: input.postStatus,
                headers: { "Content-Type": "application/json" },
              }
            )
          )
        }
        return Promise.resolve(jsonResponse(CREATED, 201))
      }
      return Promise.resolve(
        jsonResponse({
          items: input.merchants ?? [],
          nextCursor: null,
          hasMore: false,
        })
      )
    }
    return Promise.resolve(jsonResponse(null))
  }) as typeof fetch
}

function findButton(text: string): HTMLButtonElement | undefined {
  return Array.from(
    document.querySelectorAll<HTMLButtonElement>("button")
  ).find((button) => (button.textContent ?? "").includes(text))
}

function drawerCancelButton(title: string): HTMLButtonElement | undefined {
  const popup = Array.from(
    document.querySelectorAll<HTMLElement>('[data-slot="drawer-popup"]')
  ).find((item) =>
    Array.from(item.querySelectorAll('[data-slot="drawer-title"]')).some(
      (heading) => heading.textContent === title
    )
  )
  if (!popup) {
    return undefined
  }
  return Array.from(popup.querySelectorAll<HTMLButtonElement>("button")).find(
    (button) => (button.textContent ?? "").includes("Cancelar")
  )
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

async function renderPicker(input: {
  kind?: "MERCHANT" | "ORIGIN"
  none?: { label: string; onSelect: () => void }
  onOpenChange?: (open: boolean) => void
  onSelect?: (merchant: FinanceMerchant) => void
  onCreated?: (merchant: FinanceMerchant) => void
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
        null,
        createElement(pickerSheet.MerchantPickerSheet, {
          open: true,
          onOpenChange: input.onOpenChange ?? (() => {}),
          ...(input.kind ? { kind: input.kind } : {}),
          ...(input.none ? { none: input.none } : {}),
          display: DISPLAY,
          onSelect: input.onSelect ?? (() => {}),
          onCreated: input.onCreated,
        })
      )
    )
  )
}

describe("MerchantPickerSheet", () => {
  it("sin kind muestra tabs Comercios/Orígenes con Comercios por defecto", async () => {
    stubApi({ merchants: [MERCHANT, CREATED] })
    await renderPicker({})

    await dom.waitForScreen(() => {
      assert.match(document.body.textContent ?? "", /Elegir comercio u origen/)
    })
    const tabs = Array.from(
      document.querySelectorAll<HTMLElement>('[role="tab"]')
    )
    assert.deepEqual(
      tabs.map((tab) => (tab.textContent ?? "").trim()),
      ["Comercios", "Orígenes"]
    )
    assert.ok(findButton("Nuevo comercio"), "falta Nuevo comercio")
    assert.equal(findButton("Nuevo origen"), undefined)
    const search = document.querySelector<HTMLInputElement>(
      'input[aria-label="Buscar comercio u origen"]'
    )
    assert.ok(search, "falta el buscador sin kind")
    assert.ok(
      search.closest("div[class*='sticky']"),
      "el buscador debe quedar sticky"
    )
    await dom.waitForScreen(() => {
      assert.ok(findButton("Peluquería"))
      assert.equal(findButton("Deuda Juan"), undefined)
    })

    const originsTab = tabs.find((tab) =>
      (tab.textContent ?? "").includes("Orígenes")
    )
    assert.ok(originsTab)
    await act(async () => {
      originsTab.click()
    })
    await dom.waitForScreen(() => {
      assert.ok(findButton("Nuevo origen"), "falta Nuevo origen")
      assert.ok(findButton("Deuda Juan"))
      assert.equal(findButton("Peluquería"), undefined)
    })
  })

  it("pinta la fila de todos como card con icono redondo y sin chevron", async () => {
    stubApi({ merchants: [MERCHANT] })
    let cleared = 0
    await renderPicker({
      none: {
        label: "Todos los comercios y orígenes",
        onSelect: () => {
          cleared += 1
        },
      },
    })

    let none: HTMLButtonElement | undefined
    await dom.waitForScreen(() => {
      none = findButton("Todos los comercios y orígenes")
      assert.ok(none, "falta la fila de todos")
    })
    assert.ok(none)
    assert.match(none.className, /rounded-2xl/)
    assert.match(none.className, /border-border/)
    assert.match(none.className, /bg-card/)
    assert.match(none.className, /cursor-pointer/)
    const media = none.querySelector("[data-slot='item-media']")
    assert.equal(media?.getAttribute("data-variant"), "icon")
    assert.equal(none.querySelector(".lucide-chevron-down"), null)
    assert.equal(none.querySelector(".lucide-chevron-right"), null)

    await act(async () => {
      none.click()
    })
    assert.equal(cleared, 1)
  })

  it("muestra el botón Nuevo comercio sin Cancelar y el vacío actualizado", async () => {
    stubApi()
    await renderPicker({ kind: "MERCHANT" })

    assert.ok(findButton("Nuevo comercio"), "falta el botón Nuevo comercio")
    assert.equal(findButton("Cancelar"), undefined)
    await dom.waitForScreen(() => {
      assert.match(
        document.body.textContent ?? "",
        /Crea uno con el botón Nuevo comercio\./
      )
    })
    assert.doesNotMatch(document.body.textContent ?? "", /Escribe el nombre/)
  })

  it("crea un origen con kind ORIGIN, sugiere categorías INCOME, selecciona el creado y cierra el picker", async () => {
    stubApi({ categories: CATEGORIES })
    const created: FinanceMerchant[] = []
    const openChanges: boolean[] = []
    await renderPicker({
      kind: "ORIGIN",
      onOpenChange: (open) => openChanges.push(open),
      onCreated: (merchant) => created.push(merchant),
    })

    const createButton = findButton("Nuevo origen")
    assert.ok(createButton, "falta el botón Nuevo origen")
    await act(async () => {
      createButton.click()
    })

    await dom.waitForScreen(() => {
      assert.match(
        document.body.textContent ?? "",
        /Nombre y categoría del origen; el logo se añade después\./
      )
    })

    const categoryTrigger = findButton("Sin categoría")
    assert.ok(categoryTrigger, "falta el selector de categoría del origen")
    await act(async () => {
      categoryTrigger.click()
    })
    await dom.waitForScreen(() => {
      assert.match(document.body.textContent ?? "", /Salario/)
    })
    assert.doesNotMatch(document.body.textContent ?? "", /Comida/)
    const categoryCancel = drawerCancelButton("Elegir categoría")
    assert.ok(categoryCancel, "falta cerrar el picker de categoría")
    await act(async () => {
      categoryCancel.click()
    })

    const nameInput = document.querySelector<HTMLInputElement>("#merchant-name")
    assert.ok(nameInput, "falta el campo de nombre del origen")
    await act(async () => {
      writeInput(nameInput, "Deuda Juan")
    })

    const saveButton = findButton("Guardar")
    assert.ok(saveButton, "falta el botón Guardar")
    await act(async () => {
      saveButton.click()
    })

    await dom.waitForScreen(() => {
      assert.equal(created.length, 1)
    })
    assert.equal(postedBodies.length, 1)
    assert.equal(postedBodies[0].kind, "ORIGIN")
    assert.equal(postedBodies[0].name, "Deuda Juan")
    assert.equal(created[0].id, "merchant-new")
    assert.deepEqual(openChanges, [false])
  })

  it("crea un comercio con kind MERCHANT y sin onCreated selecciona con onSelect", async () => {
    stubApi()
    const selected: FinanceMerchant[] = []
    const openChanges: boolean[] = []
    await renderPicker({
      kind: "MERCHANT",
      onOpenChange: (open) => openChanges.push(open),
      onSelect: (merchant) => selected.push(merchant),
    })

    const createButton = findButton("Nuevo comercio")
    assert.ok(createButton)
    await act(async () => {
      createButton.click()
    })
    await dom.waitForScreen(() => {
      assert.match(
        document.body.textContent ?? "",
        /Nombre y categoría; el logo se añade después\./
      )
    })

    const nameInput = document.querySelector<HTMLInputElement>("#merchant-name")
    assert.ok(nameInput)
    await act(async () => {
      writeInput(nameInput, "Colmado")
    })
    const saveButton = findButton("Guardar")
    assert.ok(saveButton)
    await act(async () => {
      saveButton.click()
    })

    await dom.waitForScreen(() => {
      assert.equal(selected.length, 1)
    })
    assert.equal(postedBodies[0].kind, "MERCHANT")
    assert.equal(postedBodies[0].name, "Colmado")
    assert.deepEqual(openChanges, [false])
  })

  it("si falla la creación no cierra el picker", async () => {
    stubApi({ postStatus: 400 })
    const openChanges: boolean[] = []
    await renderPicker({
      kind: "ORIGIN",
      onOpenChange: (open) => openChanges.push(open),
    })

    const createButton = findButton("Nuevo origen")
    assert.ok(createButton)
    await act(async () => {
      createButton.click()
    })
    const nameInput = document.querySelector<HTMLInputElement>("#merchant-name")
    assert.ok(nameInput)
    await act(async () => {
      writeInput(nameInput, "Deuda Juan")
    })
    const saveButton = findButton("Guardar")
    assert.ok(saveButton)
    await act(async () => {
      saveButton.click()
    })
    await dom.waitForScreen(() => {
      assert.equal(postedBodies.length, 1)
    })
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 30))
    })
    assert.deepEqual(openChanges, [])
  })

  it("en edición titula Editar origen y Editar comercio", async () => {
    stubApi()
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    })
    await dom.render(
      createElement(
        QueryClientProvider,
        { client: queryClient },
        createElement(
          TestNextRouter,
          null,
          createElement(editSheet.MerchantEditSheet, {
            open: true,
            onOpenChange: () => {},
            merchant: CREATED,
          })
        )
      )
    )
    assert.match(document.body.textContent ?? "", /Editar origen/)
    assert.match(
      document.body.textContent ?? "",
      /Nombre, logo, categoría y alias del origen\./
    )

    await dom.render(
      createElement(
        QueryClientProvider,
        { client: queryClient },
        createElement(
          TestNextRouter,
          null,
          createElement(editSheet.MerchantEditSheet, {
            open: true,
            onOpenChange: () => {},
            merchant: { ...CREATED, kind: "MERCHANT" },
          })
        )
      )
    )
    assert.match(document.body.textContent ?? "", /Editar comercio/)
    assert.match(
      document.body.textContent ?? "",
      /Nombre, logo, categoría y alias\./
    )
  })

  it("al cerrar el drawer de creación vuelve al picker con su búsqueda", async () => {
    stubApi()
    let closed = 0
    await renderPicker({
      kind: "MERCHANT",
      onOpenChange: (open) => {
        if (!open) {
          closed += 1
        }
      },
    })

    const searchInput = document.querySelector<HTMLInputElement>(
      'input[aria-label="Buscar comercio"]'
    )
    assert.ok(searchInput, "falta el buscador del picker")
    await act(async () => {
      writeInput(searchInput, "Colmado")
    })

    const createButton = findButton("Nuevo comercio")
    assert.ok(createButton)
    await act(async () => {
      createButton.click()
    })
    await dom.waitForScreen(() => {
      assert.ok(findButton("Cancelar"), "no abrió el drawer de creación")
    })

    const cancelButton = findButton("Cancelar")
    assert.ok(cancelButton)
    await act(async () => {
      cancelButton.click()
    })

    await dom.waitForScreen(() => {
      assert.match(document.body.textContent ?? "", /Elegir comercio/)
    })
    assert.equal(closed, 0)
    const stillThere = document.querySelector<HTMLInputElement>(
      'input[aria-label="Buscar comercio"]'
    )
    assert.equal(stillThere?.value, "Colmado")
  })
})
