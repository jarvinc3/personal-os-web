import assert from "node:assert/strict"
import { after, afterEach, before, beforeEach, describe, it } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, createElement } from "react"

import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { TimelineTransactionFilters } from "@/src/modules/finance/shared/lib/ledger/transactions/transactions-query"
import type {
  FinanceAccount,
  FinanceCategory,
  FinanceMerchant,
} from "@/src/modules/finance/shared/types/entities.types"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { TestNextRouter } from "@/src/shared/lib/fixtures/test-next-router"

type FilterSheetModule =
  typeof import("@/src/modules/finance/transactions/components/transactions-list/transaction-filter-sheet")

type FilterSheetProps = Parameters<
  FilterSheetModule["TransactionFilterSheet"]
>[0]

const DISPLAY: FinanceMoneyDisplay = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "es-DO",
}

const EXPENSE_CATEGORY: FinanceCategory = {
  id: "cat-food",
  name: "Comida",
  icon: "utensils",
  color: "#22C55E",
  parentId: null,
  isSystem: false,
  type: "EXPENSE",
  createdAt: "2026-12-01T12:00:00.000Z",
}

const INCOME_CATEGORY: FinanceCategory = {
  id: "cat-salary",
  name: "Nómina",
  icon: "wallet",
  color: "#0EA5E9",
  parentId: null,
  isSystem: false,
  type: "INCOME",
  createdAt: "2026-12-01T12:00:00.000Z",
}

const CASH_ACCOUNT: FinanceAccount = {
  id: "acc-cash",
  institutionId: null,
  institutionName: null,
  name: "Efectivo",
  type: "CASH",
  currency: "DOP",
  accountNumberLast4: null,
  balance: "1000.00",
  earmarkedAmount: "0.00",
  freeBalance: "1000.00",
  color: null,
  isActive: true,
  createdAt: "2026-12-01T12:00:00.000Z",
  updatedAt: "2026-12-01T12:00:00.000Z",
}

const MERCHANT: FinanceMerchant = {
  id: "merchant-1",
  name: "Peluquería",
  kind: "MERCHANT",
  normalizedKey: "peluqueria",
  aliases: [],
  categoryId: null,
  logoUrl: null,
  createdAt: "2026-12-01T12:00:00.000Z",
  monthSpend: "0.00",
  monthMovements: 0,
}

let sheet: FilterSheetModule
let dom: Awaited<ReturnType<typeof installTestDom>>
let originalFetch: typeof fetch
let supabase: ReturnType<
  (typeof import("@/src/config/supabase/client"))["getSupabaseBrowserClient"]
>

before(async () => {
  dom = await installTestDom()
  originalFetch = globalThis.fetch
  const { getSupabaseBrowserClient } =
    await import("@/src/config/supabase/client")
  supabase = getSupabaseBrowserClient()
  sheet =
    await import("@/src/modules/finance/transactions/components/transactions-list/transaction-filter-sheet")
})

beforeEach(async () => {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = String(input)
    if (url.includes("/finance/categories")) {
      return new Response(JSON.stringify({ data: [] }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    }
    if (url.includes("/finance/merchants/merchant-1")) {
      return new Response(JSON.stringify({ data: MERCHANT }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    }
    if (url.includes("/finance/merchants")) {
      return new Response(
        JSON.stringify({
          data: {
            items: [MERCHANT],
            nextCursor: null,
            hasMore: false,
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    }
    return new Response(
      JSON.stringify({
        data: { items: [], nextCursor: null, hasMore: false },
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    )
  }) as typeof fetch
  await dom.render(null)
})

afterEach(() => {
  globalThis.fetch = originalFetch
})

after(async () => {
  await supabase.auth.dispose()
  globalThis.fetch = originalFetch
  await dom?.cleanup()
})

async function renderSheet(
  overrides: Partial<FilterSheetProps> = {}
): Promise<{ applied: TimelineTransactionFilters[] }> {
  const applied: TimelineTransactionFilters[] = []
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  const props: FilterSheetProps = {
    open: true,
    onOpenChange: () => {},
    enabled: true,
    filters: {},
    accounts: [CASH_ACCOUNT],
    cards: [],
    categories: [EXPENSE_CATEGORY, INCOME_CATEGORY],
    display: DISPLAY,
    onApply: (filters) => applied.push(filters),
    ...overrides,
  }
  await dom.render(
    createElement(
      TestNextRouter,
      {
        initialPath: "/finance/transactions?sheet=transaction-filters-sheet",
      },
      createElement(
        QueryClientProvider,
        { client: queryClient },
        createElement(sheet.TransactionFilterSheet, props)
      )
    )
  )
  return { applied }
}

async function waitForText(text: string): Promise<void> {
  await dom.waitForScreen(() => {
    assert.match(document.body.textContent ?? "", new RegExp(text))
  })
}

function topDrawer(): HTMLElement {
  const popups = Array.from(
    document.querySelectorAll<HTMLElement>('[data-slot="drawer-popup"]')
  )
  const popup = popups.at(-1)
  assert.ok(popup, "falta el drawer abierto")
  return popup
}

function buttonIn(
  root: ParentNode,
  text: string
): HTMLButtonElement | undefined {
  return Array.from(root.querySelectorAll<HTMLButtonElement>("button")).find(
    (button) => (button.textContent ?? "").includes(text)
  )
}

async function clickButton(root: ParentNode, text: string): Promise<void> {
  const button = buttonIn(root, text)
  assert.ok(button, `falta el botón ${text}`)
  await act(async () => {
    button.click()
  })
}

async function applyFilters(): Promise<void> {
  const button = Array.from(
    document.querySelectorAll<HTMLButtonElement>("button")
  ).find((item) => (item.textContent ?? "").includes("Aplicar filtros"))
  assert.ok(button, "falta Aplicar filtros")
  await act(async () => {
    button.click()
  })
}

function writeIntoInput(input: HTMLInputElement, value: string): void {
  const setter = Object.getOwnPropertyDescriptor(
    window.HTMLInputElement.prototype,
    "value"
  )?.set
  setter?.call(input, value)
  input.dispatchEvent(new window.Event("input", { bubbles: true }))
}

describe("TransactionFilterSheet", () => {
  it("quita los selects inline de entidades y deja Tipo y Estado con icono", async () => {
    await renderSheet()
    await waitForText("Filtrar movimientos")

    assert.doesNotMatch(
      topDrawer().textContent ?? "",
      /Acota la lista y sus totales/
    )
    assert.equal(document.querySelector("#transaction-filter-category"), null)
    assert.equal(document.querySelector("#transaction-filter-merchant"), null)
    assert.equal(document.querySelector("#transaction-filter-instrument"), null)
    assert.equal(
      document.querySelector("#transaction-filter-merchant-search"),
      null
    )
    assert.equal(
      document.querySelectorAll(
        "[data-slot='drawer-popup'] input[type='search']"
      ).length,
      0
    )

    const type = document.querySelector("#transaction-filter-type")
    const status = document.querySelector("#transaction-filter-status")
    assert.ok(type)
    assert.ok(status)
    assert.ok(type.querySelector("svg"), "el select Tipo no pinta su icono")
    assert.ok(status.querySelector("svg"), "el select Estado no pinta su icono")

    const drawer = topDrawer()
    assert.ok(buttonIn(drawer, "Todas las categorías"))
    assert.ok(buttonIn(drawer, "Todos los comercios"))
    assert.ok(buttonIn(drawer, "Todas las cuentas y tarjetas"))
  })

  it("abre el drawer de categoría, elige una y conserva el resto del borrador", async () => {
    const { applied } = await renderSheet({
      filters: {
        type: "CREDIT",
        status: "PENDING",
        merchantId: "merchant-1",
        amountMin: 5,
        amountMax: 50,
      },
    })
    await waitForText("Filtrar movimientos")

    await clickButton(topDrawer(), "Todas las categorías")
    await waitForText("Elegir categoría")

    const picker = topDrawer()
    assert.equal(picker.querySelector('[role="tab"]'), null)
    assert.ok(buttonIn(picker, "Nómina"))
    assert.equal(buttonIn(picker, "Comida"), undefined)

    await clickButton(picker, "Nómina")
    await applyFilters()

    assert.equal(applied.length, 1)
    assert.deepEqual(applied[0], {
      type: "CREDIT",
      status: "PENDING",
      categoryId: "cat-salary",
      merchantId: "merchant-1",
      amountMin: 5,
      amountMax: 50,
    })
  })

  it("limpia la categoría con Todas las categorías", async () => {
    const { applied } = await renderSheet({
      filters: { categoryId: "cat-food" },
    })
    await waitForText("Filtrar movimientos")

    await clickButton(topDrawer(), "Comida")
    await waitForText("Elegir categoría")

    const picker = topDrawer()
    const noneRow = Array.from(
      picker.querySelectorAll<HTMLButtonElement>("button")
    ).find((button) => button.textContent?.includes("Todas las categorías"))
    assert.ok(noneRow, "falta la opción Todas las categorías")
    await act(async () => {
      noneRow.click()
    })
    await applyFilters()

    assert.equal(applied.length, 1)
    assert.deepEqual(applied[0], {})
  })

  it("elige comercio en su drawer y permite volver a todos", async () => {
    const { applied } = await renderSheet({
      filters: { categoryId: "cat-food" },
    })
    await waitForText("Filtrar movimientos")

    await clickButton(topDrawer(), "Todos los comercios")
    await waitForText("Elegir comercio u origen")
    await waitForText("Peluquería")

    await clickButton(topDrawer(), "Peluquería")
    await applyFilters()

    assert.equal(applied.length, 1)
    assert.deepEqual(applied[0], {
      categoryId: "cat-food",
      merchantId: "merchant-1",
    })

    await dom.render(null)
    const cleared = await renderSheet({ filters: { merchantId: "merchant-1" } })
    await waitForText("Filtrar movimientos")
    await waitForText("Peluquería")
    await clickButton(topDrawer(), "Peluquería")
    await waitForText("Elegir comercio u origen")

    const picker = topDrawer()
    const noneRow = Array.from(
      picker.querySelectorAll<HTMLButtonElement>("button")
    ).find((button) => button.textContent?.includes("Todos los comercios"))
    assert.ok(noneRow, "falta la opción Todos los comercios")
    await act(async () => {
      noneRow.click()
    })
    await applyFilters()

    assert.equal(cleared.applied.length, 1)
    assert.deepEqual(cleared.applied[0], {})
  })

  it("limpia los filtros desde el pie sin cerrar y aplica vacío", async () => {
    const closed: boolean[] = []
    const { applied } = await renderSheet({
      filters: { categoryId: "cat-food", amountMin: 10 },
      onOpenChange: (open) => closed.push(open),
    })
    await waitForText("Filtrar movimientos")

    const drawer = topDrawer()
    assert.ok(buttonIn(drawer, "Limpiar filtros"), "falta Limpiar filtros")
    assert.equal(buttonIn(drawer, "Cancelar"), undefined)
    assert.equal(
      document.querySelector('button[aria-label="Opciones de los filtros"]'),
      null
    )

    await clickButton(drawer, "Limpiar filtros")
    await dom.waitForScreen(() => {
      assert.ok(buttonIn(topDrawer(), "Todas las categorías"))
    })
    assert.deepEqual(closed, [])

    await applyFilters()
    assert.equal(applied.length, 1)
    assert.deepEqual(applied[0], {})
    assert.deepEqual(closed, [false])
  })

  it("cierra con la X del encabezado sin aplicar", async () => {
    const closed: boolean[] = []
    const { applied } = await renderSheet({
      onOpenChange: (open) => closed.push(open),
    })
    await waitForText("Filtrar movimientos")

    const close = topDrawer().querySelector<HTMLButtonElement>(
      'button[aria-label="Cerrar"]'
    )
    assert.ok(close, "falta la X del encabezado")
    await act(async () => {
      close.click()
    })
    assert.deepEqual(closed, [false])
    assert.equal(applied.length, 0)
  })

  it("sin tipo fijo abre categoría y comercio con tabs", async () => {
    const { applied } = await renderSheet()
    await waitForText("Filtrar movimientos")

    await clickButton(topDrawer(), "Todas las categorías")
    await waitForText("Elegir categoría")
    const categoryPicker = topDrawer()
    assert.ok(
      Array.from(categoryPicker.querySelectorAll('[role="tab"]')).some((tab) =>
        (tab.textContent ?? "").includes("Gasto")
      ),
      "falta la pestaña Gasto"
    )
    assert.ok(
      Array.from(categoryPicker.querySelectorAll('[role="tab"]')).some((tab) =>
        (tab.textContent ?? "").includes("Ingreso")
      ),
      "falta la pestaña Ingreso"
    )
    const incomeTab = Array.from(
      categoryPicker.querySelectorAll<HTMLElement>('[role="tab"]')
    ).find((tab) => (tab.textContent ?? "").includes("Ingreso"))
    assert.ok(incomeTab)
    await act(async () => {
      incomeTab.click()
    })
    await dom.waitForScreen(() => {
      assert.ok(buttonIn(topDrawer(), "Nómina"))
      assert.equal(buttonIn(topDrawer(), "Comida"), undefined)
    })
    await clickButton(topDrawer(), "Nómina")
    await applyFilters()

    assert.equal(applied.length, 1)
    assert.deepEqual(applied[0], { categoryId: "cat-salary" })

    await dom.render(null)
    await renderSheet()
    await waitForText("Filtrar movimientos")
    await clickButton(topDrawer(), "Todos los comercios y orígenes")
    await waitForText("Elegir comercio u origen")
    const merchantPicker = topDrawer()
    assert.ok(
      Array.from(merchantPicker.querySelectorAll('[role="tab"]')).some((tab) =>
        (tab.textContent ?? "").includes("Comercios")
      ),
      "falta la pestaña Comercios"
    )
    const originsTab = Array.from(
      merchantPicker.querySelectorAll<HTMLElement>('[role="tab"]')
    ).find((tab) => (tab.textContent ?? "").includes("Orígenes"))
    assert.ok(originsTab, "falta la pestaña Orígenes")
    await act(async () => {
      originsTab.click()
    })
    await dom.waitForScreen(() => {
      assert.ok(buttonIn(topDrawer(), "Nuevo origen"))
    })
  })

  it("valida el rango de montos sin aplicar", async () => {
    const { applied } = await renderSheet()
    await waitForText("Filtrar movimientos")

    const min = document.querySelector<HTMLInputElement>(
      "#transaction-filter-amount-min"
    )
    const max = document.querySelector<HTMLInputElement>(
      "#transaction-filter-amount-max"
    )
    assert.ok(min)
    assert.ok(max)
    await act(async () => {
      writeIntoInput(min, "100")
      writeIntoInput(max, "50")
    })
    await applyFilters()

    assert.equal(applied.length, 0)
    await waitForText(/monto mínimo no puede ser mayor/)
  })

  it("elige cuenta o tarjeta en su drawer y limpia a todas", async () => {
    const { applied } = await renderSheet({
      filters: { categoryId: "cat-food" },
    })
    await waitForText("Filtrar movimientos")

    await clickButton(topDrawer(), "Todas las cuentas y tarjetas")
    await waitForText("Seleccionar institución")
    await waitForText("Efectivo")

    await clickButton(topDrawer(), "Efectivo")
    await applyFilters()

    assert.equal(applied.length, 1)
    assert.deepEqual(applied[0], {
      categoryId: "cat-food",
      accountId: "acc-cash",
    })

    await dom.render(null)
    const cleared = await renderSheet({
      filters: { accountId: "acc-cash" },
    })
    await waitForText("Filtrar movimientos")
    await waitForText("Efectivo")
    await clickButton(topDrawer(), "Efectivo")
    await waitForText("Seleccionar institución")

    const picker = topDrawer()
    const noneRow = Array.from(
      picker.querySelectorAll<HTMLButtonElement>("button")
    ).find((button) =>
      button.textContent?.includes("Todas las cuentas y tarjetas")
    )
    assert.ok(noneRow, "falta la opción Todas las cuentas y tarjetas")
    await act(async () => {
      noneRow.click()
    })
    await applyFilters()

    assert.equal(cleared.applied.length, 1)
    assert.deepEqual(cleared.applied[0], {})
  })
})
