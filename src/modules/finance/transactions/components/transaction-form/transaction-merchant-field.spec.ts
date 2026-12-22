import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, createElement } from "react"
import { useForm } from "react-hook-form"

import type {
  FinanceMerchant,
  FinanceTransaction,
} from "@/src/modules/finance/shared/types/entities.types"
import { EMPTY_TRANSACTION_PREFILL } from "@/src/modules/finance/transactions/lib/transaction/transaction-prefill"
import type { TransactionFormValues } from "@/src/modules/finance/transactions/lib/transaction/transaction-form"
import type { MovementType } from "@/src/modules/finance/transactions/lib/transaction/transaction-form-values"
import { TestNextRouter } from "@/src/shared/lib/fixtures/test-next-router"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

type FieldModule =
  typeof import("@/src/modules/finance/transactions/components/transaction-form/transaction-merchant-field")
type FieldsHook =
  (typeof import("@/src/modules/finance/transactions/hooks/use-transaction-form-fields"))["useTransactionFormFields"]

let dom: Awaited<ReturnType<typeof installTestDom>>
let fieldModule: FieldModule
let useTransactionFormFields: FieldsHook
let supabase: ReturnType<
  (typeof import("@/src/config/supabase/client"))["getSupabaseBrowserClient"]
>
let originalFetch: typeof fetch

const DISPLAY = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "es-DO",
}

const CATEGORIES = [
  {
    id: "cat-food",
    name: "Comida",
    icon: "utensils",
    color: "#22C55E",
    parentId: null,
    isSystem: false,
    type: "EXPENSE" as const,
    createdAt: "2026-12-01T12:00:00.000Z",
  },
]

const MERCHANT: FinanceMerchant = {
  id: "merchant-1",
  name: "Colmado",
  kind: "MERCHANT",
  normalizedKey: "colmado",
  aliases: [],
  categoryId: "cat-food",
  categorySource: "MANUAL",
  domain: null,
  logoUrl: null,
  createdAt: "2026-12-01T12:00:00.000Z",
  monthSpend: "0.00",
  monthMovements: 0,
}

const PREFILL_MERCHANT: FinanceMerchant = {
  ...MERCHANT,
  id: "merchant-prefill",
  name: "Farmacia",
  normalizedKey: "farmacia",
}

function jsonResponse(body: unknown): Response {
  return new Response(JSON.stringify({ data: body }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  })
}

before(async () => {
  dom = await installTestDom()
  originalFetch = globalThis.fetch
  fieldModule =
    await import("@/src/modules/finance/transactions/components/transaction-form/transaction-merchant-field")
  const hookModule =
    await import("@/src/modules/finance/transactions/hooks/use-transaction-form-fields")
  useTransactionFormFields = hookModule.useTransactionFormFields
  const { getSupabaseBrowserClient } =
    await import("@/src/config/supabase/client")
  supabase = getSupabaseBrowserClient()
})

beforeEach(async () => {
  globalThis.fetch = originalFetch
  await dom.render(null)
})

after(async () => {
  await supabase.auth.dispose()
  globalThis.fetch = originalFetch
  await dom?.cleanup()
})

function Probe({
  type,
  merchantName,
  selectedMerchant,
  fallbackName = null,
  fallbackLogoUrl = null,
  errorMessage,
  onOpenPicker,
}: {
  type: MovementType
  merchantName: string
  selectedMerchant: FinanceMerchant | null
  fallbackName?: string | null
  fallbackLogoUrl?: string | null
  errorMessage?: string
  onOpenPicker: () => void
}) {
  const { control } = useForm<TransactionFormValues>({
    defaultValues: {
      type,
      amount: "",
      currency: "DOP",
      transactionDate: "",
      destination: "",
      categoryId: "",
      status: "CONFIRMED",
      merchant: merchantName,
      description: "",
      notes: "",
    },
  })
  return createElement(fieldModule.TransactionMerchantField, {
    control,
    errors: errorMessage ? { merchant: { message: errorMessage } } : {},
    type,
    display: DISPLAY,
    categories: CATEGORIES,
    selectedMerchant,
    fallbackName,
    fallbackLogoUrl,
    onOpenPicker,
  })
}

function findButtonByLabel(label: string): HTMLButtonElement | undefined {
  return Array.from(
    document.querySelectorAll<HTMLButtonElement>("button")
  ).find((button) => button.getAttribute("aria-label") === label)
}

describe("TransactionMerchantField", () => {
  it("sin selección muestra la fila de Elegir comercio y abre el picker", async () => {
    let opened = 0
    await dom.render(
      createElement(Probe, {
        type: "DEBIT",
        merchantName: "",
        selectedMerchant: null,
        onOpenPicker: () => {
          opened += 1
        },
      })
    )

    assert.match(document.body.textContent ?? "", /Comercio/)
    assert.match(document.body.textContent ?? "", /Elegir comercio/)
    const trigger = Array.from(
      document.querySelectorAll<HTMLButtonElement>("button")
    ).find((button) => button.textContent?.includes("Elegir comercio"))
    assert.ok(trigger, "falta el disparador del comercio")
    await act(async () => {
      trigger.click()
    })
    assert.equal(opened, 1)
  })

  it("en ingreso usa Origen y Elegir origen", async () => {
    await dom.render(
      createElement(Probe, {
        type: "CREDIT",
        merchantName: "",
        selectedMerchant: null,
        onOpenPicker: () => {},
      })
    )

    assert.match(document.body.textContent ?? "", /Origen/)
    assert.match(document.body.textContent ?? "", /Elegir origen/)
    assert.ok(document.querySelector(".lucide-hand-coins"))
  })

  it("con comercio seleccionado pinta su card compacta y reabre el picker", async () => {
    let opened = 0
    await dom.render(
      createElement(Probe, {
        type: "DEBIT",
        merchantName: "Colmado",
        selectedMerchant: MERCHANT,
        onOpenPicker: () => {
          opened += 1
        },
      })
    )

    const card = findButtonByLabel("Abrir Colmado")
    assert.ok(card, "falta la card compacta del comercio")
    assert.match(card.textContent ?? "", /utensils/)
    await act(async () => {
      card.click()
    })
    assert.equal(opened, 1)
  })

  it("usa la card de respaldo cuando hay nombre pero todavía no hay comercio resuelto", async () => {
    await dom.render(
      createElement(Probe, {
        type: "DEBIT",
        merchantName: "Farmacia",
        selectedMerchant: null,
        fallbackName: null,
        onOpenPicker: () => {},
      })
    )

    const card = findButtonByLabel("Abrir Farmacia")
    assert.ok(card, "falta la card de respaldo")
    assert.match(card.textContent ?? "", /Farmacia/)
  })

  it("pinta la card aunque la categoría del comercio no esté en el catálogo", async () => {
    await dom.render(
      createElement(Probe, {
        type: "DEBIT",
        merchantName: "Colmado",
        selectedMerchant: { ...MERCHANT, categoryId: "missing" },
        onOpenPicker: () => {},
      })
    )

    const card = findButtonByLabel("Abrir Colmado")
    assert.ok(card, "falta la card del comercio")
    assert.doesNotMatch(card.textContent ?? "", /utensils/)
  })

  it("muestra el error de validación debajo del campo", async () => {
    await dom.render(
      createElement(Probe, {
        type: "DEBIT",
        merchantName: "",
        selectedMerchant: null,
        errorMessage: "Revisa el comercio",
        onOpenPicker: () => {},
      })
    )

    const alert = document.querySelector('[role="alert"]')
    assert.match(alert?.textContent ?? "", /Revisa el comercio/)
  })
})

function FieldsProbe({
  mode = "create",
  prefillMerchant = "Farmacia",
  transaction = null,
}: {
  mode?: "create" | "edit"
  prefillMerchant?: string
  transaction?: FinanceTransaction | null
}) {
  const fields = useTransactionFormFields({
    mode,
    initialType: "DEBIT",
    initialPrefill: {
      ...EMPTY_TRANSACTION_PREFILL,
      merchant: prefillMerchant,
    },
    transaction,
    defaultCurrency: "DOP",
    enabled: true,
    categories: CATEGORIES,
    accounts: [],
    cards: [],
  })
  return createElement(
    "div",
    null,
    createElement(
      "output",
      { id: "state" },
      JSON.stringify({
        merchantName: fields.formValues.merchant ?? "",
        selectedMerchantId: fields.selectedMerchant?.id ?? null,
        categoryId: fields.formValues.categoryId ?? "",
      })
    ),
    createElement(
      "button",
      {
        id: "select",
        type: "button",
        onClick: () => fields.applyMerchantSelection(MERCHANT),
      },
      "Seleccionar"
    ),
    createElement(
      "button",
      {
        id: "change-type",
        type: "button",
        onClick: () => {
          fields.setValue("type", "CREDIT")
          fields.clearIncompatibleCategory("CREDIT")
        },
      },
      "Cambiar a ingreso"
    )
  )
}

function fieldsSnapshot(): {
  merchantName: string
  selectedMerchantId: string | null
  categoryId: string
} {
  const output = dom.container.querySelector("#state")
  assert.ok(output?.textContent, "falta el estado del formulario")
  return JSON.parse(output.textContent) as {
    merchantName: string
    selectedMerchantId: string | null
    categoryId: string
  }
}

async function mountFieldsProbe(
  props: Parameters<typeof FieldsProbe>[0] = {}
): Promise<void> {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  await dom.render(
    createElement(
      QueryClientProvider,
      { client: queryClient },
      createElement(TestNextRouter, null, createElement(FieldsProbe, props))
    )
  )
}

function editTransaction(
  overrides: Partial<FinanceTransaction> = {}
): FinanceTransaction {
  return {
    id: "tx-1",
    type: "DEBIT",
    merchant: "Colmado",
    merchantId: "merchant-1",
    merchantName: "Colmado",
    merchantLogoUrl: null,
    categoryId: "cat-food",
    ...overrides,
  } as FinanceTransaction
}

describe("transaction form merchant selection", () => {
  it("resuelve por nombre el comercio del prefill en los comercios disponibles", async () => {
    globalThis.fetch = ((input: RequestInfo | URL) => {
      const url = new URL(String(input))
      if (url.pathname.endsWith("/finance/merchants")) {
        return Promise.resolve(
          jsonResponse({
            items: [PREFILL_MERCHANT],
            nextCursor: null,
            hasMore: false,
          })
        )
      }
      return Promise.resolve(jsonResponse(null))
    }) as typeof fetch
    await mountFieldsProbe()

    await dom.waitForScreen(() => {
      assert.equal(fieldsSnapshot().selectedMerchantId, "merchant-prefill")
    })
    assert.equal(fieldsSnapshot().merchantName, "Farmacia")
  })

  it("sin nombre de comercio no consulta ni resuelve comercio", async () => {
    await mountFieldsProbe({ prefillMerchant: "" })
    assert.deepEqual(fieldsSnapshot(), {
      merchantName: "",
      selectedMerchantId: null,
      categoryId: "__none__",
    })
  })

  it("en edición resuelve el comercio por su id", async () => {
    globalThis.fetch = ((input: RequestInfo | URL) => {
      const url = new URL(String(input))
      if (url.pathname.endsWith("/finance/merchants/merchant-1")) {
        return Promise.resolve(jsonResponse(MERCHANT))
      }
      return Promise.resolve(jsonResponse(null))
    }) as typeof fetch
    await mountFieldsProbe({
      mode: "edit",
      transaction: editTransaction(),
    })

    await dom.waitForScreen(() => {
      assert.equal(fieldsSnapshot().selectedMerchantId, "merchant-1")
    })
  })

  it("en edición si el detalle falla busca por nombre y acepta un comercio sin kind", async () => {
    globalThis.fetch = ((input: RequestInfo | URL) => {
      const url = new URL(String(input))
      if (url.pathname.endsWith("/finance/merchants/merchant-fallback")) {
        return Promise.resolve(
          new Response(JSON.stringify({ message: "No existe" }), {
            status: 404,
            headers: { "Content-Type": "application/json" },
          })
        )
      }
      if (url.pathname.endsWith("/finance/merchants")) {
        return Promise.resolve(
          jsonResponse({
            items: [
              {
                ...MERCHANT,
                id: "merchant-fallback",
                kind: undefined,
              },
            ],
            nextCursor: null,
            hasMore: false,
          })
        )
      }
      return Promise.resolve(jsonResponse(null))
    }) as typeof fetch
    await mountFieldsProbe({
      mode: "edit",
      transaction: editTransaction({ merchantId: "merchant-fallback" }),
    })

    await dom.waitForScreen(() => {
      assert.equal(fieldsSnapshot().selectedMerchantId, "merchant-fallback")
    })
  })

  it("seleccionar un comercio llena el nombre y la categoría vacía, y cambiar de tipo lo limpia", async () => {
    await mountFieldsProbe()
    assert.equal(fieldsSnapshot().selectedMerchantId, null)

    const select = dom.container.querySelector<HTMLButtonElement>("#select")
    assert.ok(select)
    await act(async () => {
      select.click()
    })

    assert.deepEqual(fieldsSnapshot(), {
      merchantName: "Colmado",
      selectedMerchantId: "merchant-1",
      categoryId: "cat-food",
    })

    const changeType =
      dom.container.querySelector<HTMLButtonElement>("#change-type")
    assert.ok(changeType)
    await act(async () => {
      changeType.click()
    })

    assert.deepEqual(fieldsSnapshot(), {
      merchantName: "",
      selectedMerchantId: null,
      categoryId: "__none__",
    })
  })
})
