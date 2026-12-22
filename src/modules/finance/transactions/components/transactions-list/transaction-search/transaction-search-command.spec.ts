import assert from "node:assert/strict"
import { after, afterEach, before, beforeEach, describe, it } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, createElement } from "react"

import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import type { TransactionRowActions } from "@/src/modules/finance/transactions/hooks/row-actions/use-transaction-row-actions"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

type SearchCommandModule =
  typeof import("@/src/modules/finance/transactions/components/transactions-list/transaction-search/transaction-search-command")

const DISPLAY: FinanceMoneyDisplay = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "es-DO",
}

const ROW_ACTIONS: TransactionRowActions = {
  optionsFor: () => [],
  dialog: null,
  pending: false,
  permanentDialog: {
    open: false,
    onOpenChange: () => {},
    pending: false,
    onConfirm: () => {},
  },
  permanentName: "",
  confirmDialog: () => {},
  dismissDialog: () => {},
}

function transaction(
  id: string,
  overrides: Partial<FinanceTransaction> = {}
): FinanceTransaction {
  return {
    id,
    type: "DEBIT",
    status: "CONFIRMED",
    editable: "FULL",
    amount: "1200.00",
    currency: "DOP",
    ledgerAmount: "1200.00",
    ledgerCurrency: "DOP",
    amountBaseCurrency: "1200.00",
    exchangeRate: null,
    accountId: "acc-1",
    accountName: "Ahorros",
    cardId: null,
    cardName: null,
    categoryId: null,
    merchant: "Supermercado",
    notes: null,
    source: "MANUAL",
    transactionDate: "2026-12-16T12:00:00.000Z",
    description: "Compra semanal",
    transferGroupId: null,
    transferToAccountId: null,
    transferToAccountName: null,
    transferToCardId: null,
    transferToCardName: null,
    ...overrides,
  }
}

let command: SearchCommandModule
let dom: Awaited<ReturnType<typeof installTestDom>>
let originalFetch: typeof fetch
let responseState: { items: FinanceTransaction[]; fail: boolean }
let supabase: ReturnType<
  (typeof import("@/src/config/supabase/client"))["getSupabaseBrowserClient"]
>

before(async () => {
  dom = await installTestDom()
  originalFetch = globalThis.fetch
  const { getSupabaseBrowserClient } =
    await import("@/src/config/supabase/client")
  supabase = getSupabaseBrowserClient()
  command =
    await import("@/src/modules/finance/transactions/components/transactions-list/transaction-search/transaction-search-command")
})

afterEach(() => {
  globalThis.fetch = originalFetch
})

beforeEach(async () => {
  responseState = { items: [], fail: false }
  globalThis.fetch = (async () => {
    if (responseState.fail) {
      return new Response("fallo", { status: 500 })
    }
    return new Response(
      JSON.stringify({
        data: {
          items: responseState.items,
          nextCursor: null,
          hasMore: false,
        },
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    )
  }) as typeof fetch
  await dom.render(null)
})

after(async () => {
  await supabase.auth.dispose()
  globalThis.fetch = originalFetch
  await dom?.cleanup()
})

function renderCommand(
  input: {
    onSelect?: (id: string) => void
    onOpenChange?: (open: boolean) => void
  } = {}
) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  })
  return dom.render(
    createElement(
      QueryClientProvider,
      { client: queryClient },
      createElement(command.TransactionSearchCommand, {
        open: true,
        onOpenChange: input.onOpenChange ?? (() => {}),
        enabled: true,
        display: DISPLAY,
        categories: [],
        rowActions: ROW_ACTIONS,
        onSelect: input.onSelect ?? (() => {}),
      })
    )
  )
}

function searchInput(): HTMLInputElement {
  const input = document.querySelector<HTMLInputElement>(
    "[data-slot='command-input']"
  )
  assert.ok(input, "falta el input de búsqueda")
  return input
}

function writeIntoInput(input: HTMLInputElement, value: string): void {
  const setter = Object.getOwnPropertyDescriptor(
    window.HTMLInputElement.prototype,
    "value"
  )?.set
  setter?.call(input, value)
  input.dispatchEvent(new window.Event("input", { bubbles: true }))
}

function clearButtons(): HTMLButtonElement[] {
  return Array.from(
    document.querySelectorAll<HTMLButtonElement>(
      "button[aria-label='Limpiar búsqueda']"
    )
  )
}

describe("TransactionSearchCommand", () => {
  it("conserva el margen horizontal en móvil y amplía el ancho desde sm", async () => {
    await renderCommand()

    await dom.waitForScreen(() => {
      assert.ok(document.querySelector("[data-slot='dialog-content']"))
    })
    const content = document.querySelector<HTMLElement>(
      "[data-slot='dialog-content']"
    )
    assert.ok(content)
    assert.match(content.className, /max-w-\[calc\(100%-2rem\)\]/)
    assert.match(content.className, /sm:max-w-xl/)
    assert.doesNotMatch(content.className, /(?:^|\s)max-w-xl(?:\s|$)/)
  })

  it("enfoca el input, muestra la ayuda inicial y limpia con una sola X", async () => {
    await renderCommand()

    await dom.waitForScreen(() => {
      assert.match(
        document.body.textContent ?? "",
        /Escribe un comercio o una descripción para buscar\./
      )
      assert.equal(document.activeElement, searchInput())
    })
    assert.equal(searchInput().type, "text")
    assert.equal(clearButtons().length, 0)

    await act(async () => {
      writeIntoInput(searchInput(), "super")
    })

    assert.ok(
      document.querySelector("[data-slot='skeleton']"),
      "falta el skeleton mientras espera el debounce"
    )
    assert.equal(clearButtons().length, 1)

    await act(async () => {
      clearButtons()[0]?.click()
    })

    assert.equal(searchInput().value, "")
    assert.equal(clearButtons().length, 0)
    assert.match(
      document.body.textContent ?? "",
      /Escribe un comercio o una descripción para buscar\./
    )
  })

  it("muestra resultados y navega al detalle con clic o al cerrar", async () => {
    responseState.items = [transaction("tx-1")]
    const selected: string[] = []
    const closed: boolean[] = []
    await renderCommand({
      onSelect: (id) => selected.push(id),
      onOpenChange: (open) => closed.push(open),
    })

    await act(async () => {
      writeIntoInput(searchInput(), "super")
    })

    await dom.waitForScreen(() => {
      assert.match(document.body.textContent ?? "", /Supermercado/)
    })

    const item = document.querySelector<HTMLElement>(
      "[data-slot='command-item']"
    )
    assert.ok(item)
    assert.match(item.className, /rounded-2xl/)
    assert.match(item.className, /border border-border/)
    assert.match(item.className, /bg-card/)
    assert.match(item.className, /cursor-pointer/)
    assert.match(item.className, /hover:bg-muted\/50/)
    assert.match(item.className, /data-selected:ring-/)
    assert.equal(item.querySelector("button"), null)
    const group = item.closest<HTMLElement>("[data-slot='command-group']")
    assert.match(group?.className ?? "", /gap-2/)
    await act(async () => {
      item.click()
    })

    assert.deepEqual(selected, ["tx-1"])
    assert.deepEqual(closed, [false])
  })

  it("limpia el texto y los resultados al cerrar y volver a abrir", async () => {
    responseState.items = [transaction("tx-1")]
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, gcTime: Infinity } },
    })
    function renderOpen(open: boolean): Promise<void> {
      return dom.render(
        createElement(
          QueryClientProvider,
          { client: queryClient },
          createElement(command.TransactionSearchCommand, {
            open,
            onOpenChange: () => {},
            enabled: true,
            display: DISPLAY,
            categories: [],
            rowActions: ROW_ACTIONS,
            onSelect: () => {},
          })
        )
      )
    }

    await renderOpen(true)
    await act(async () => {
      writeIntoInput(searchInput(), "super")
    })
    await dom.waitForScreen(() => {
      assert.match(document.body.textContent ?? "", /Supermercado/)
    })

    await renderOpen(false)
    await renderOpen(true)

    await dom.waitForScreen(() => {
      assert.equal(searchInput().value, "")
      assert.match(
        document.body.textContent ?? "",
        /Escribe un comercio o una descripción para buscar\./
      )
      assert.doesNotMatch(document.body.textContent ?? "", /Supermercado/)
    })
  })

  it("recorre los resultados con flechas y selecciona con Enter", async () => {
    responseState.items = [
      transaction("tx-1"),
      transaction("tx-2", { merchant: "Farmacia" }),
    ]
    const selected: string[] = []
    await renderCommand({ onSelect: (id) => selected.push(id) })

    await act(async () => {
      writeIntoInput(searchInput(), "su")
    })

    await dom.waitForScreen(() => {
      assert.equal(
        document.querySelectorAll("[data-slot='command-item']").length,
        2
      )
    })

    const input = searchInput()
    await act(async () => {
      input.focus()
      input.dispatchEvent(
        new window.KeyboardEvent("keydown", {
          key: "ArrowDown",
          bubbles: true,
          cancelable: true,
        })
      )
    })
    await dom.waitForScreen(() => {
      const items = Array.from(
        document.querySelectorAll<HTMLElement>("[data-slot='command-item']")
      )
      assert.equal(items[1]?.getAttribute("data-selected"), "true")
    })
    await act(async () => {
      input.dispatchEvent(
        new window.KeyboardEvent("keydown", {
          key: "Enter",
          bubbles: true,
          cancelable: true,
        })
      )
    })

    assert.deepEqual(selected, ["tx-2"])
  })

  it("muestra el vacío y permite limpiar la búsqueda", async () => {
    responseState.items = []
    await renderCommand()

    await act(async () => {
      writeIntoInput(searchInput(), "inexistente")
    })

    await dom.waitForScreen(() => {
      assert.match(document.body.textContent ?? "", /Sin resultados/)
    })

    const clearEmpty = Array.from(
      document.querySelectorAll<HTMLButtonElement>("button")
    ).find((button) => button.textContent?.includes("Limpiar búsqueda"))
    assert.ok(clearEmpty, "falta la acción de limpiar en el vacío")
    await act(async () => {
      clearEmpty.click()
    })

    assert.equal(searchInput().value, "")
    assert.match(
      document.body.textContent ?? "",
      /Escribe un comercio o una descripción para buscar\./
    )
  })

  it("cierra con Escape sin elegir", async () => {
    const closed: boolean[] = []
    await renderCommand({ onOpenChange: (open) => closed.push(open) })

    await dom.waitForScreen(() => {
      assert.ok(document.querySelector("[data-slot='dialog-content']"))
    })
    const content = document.querySelector<HTMLElement>(
      "[data-slot='dialog-content']"
    )
    assert.ok(content)
    await act(async () => {
      content.dispatchEvent(
        new window.KeyboardEvent("keydown", {
          key: "Escape",
          bubbles: true,
          cancelable: true,
        })
      )
    })

    await dom.waitForScreen(() => {
      assert.deepEqual(closed, [false])
    })
  })

  it("muestra el error con reintento", async () => {
    responseState = { items: [transaction("tx-1")], fail: true }
    await renderCommand()

    await act(async () => {
      writeIntoInput(searchInput(), "super")
    })

    await dom.waitForScreen(() => {
      assert.match(document.body.textContent ?? "", /Reintentar/)
    })

    responseState.fail = false
    const retry = Array.from(
      document.querySelectorAll<HTMLButtonElement>("button")
    ).find((button) => button.textContent?.includes("Reintentar"))
    assert.ok(retry)
    await act(async () => {
      retry.click()
    })

    await dom.waitForScreen(() => {
      assert.match(document.body.textContent ?? "", /Supermercado/)
    })
  })
})
