import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, createElement } from "react"

import type { AiEmailMessageDetail } from "@/src/modules/intelligence"
import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import { TransactionSignalTrace } from "@/src/modules/finance/transactions/components/transaction-detail/transaction-signal-trace"
import { TestNextRouter } from "@/src/shared/lib/fixtures/test-next-router"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { formatDateTime } from "@/src/shared/lib/format/date-format"

let dom: Awaited<ReturnType<typeof installTestDom>>
let supabase: ReturnType<
  (typeof import("@/src/config/supabase/client"))["getSupabaseBrowserClient"]
>
let originalFetch: typeof fetch
let fetchImpl: typeof fetch

before(async () => {
  dom = await installTestDom()
  originalFetch = globalThis.fetch
  const { getSupabaseBrowserClient } =
    await import("@/src/config/supabase/client")
  supabase = getSupabaseBrowserClient()
})

beforeEach(async () => {
  fetchImpl = originalFetch
  globalThis.fetch = ((input, init) => fetchImpl(input, init)) as typeof fetch
  await dom.render(null)
})

after(async () => {
  await supabase.auth.dispose()
  globalThis.fetch = originalFetch
  await dom?.cleanup()
})

function transaction(
  overrides: Partial<FinanceTransaction> = {}
): FinanceTransaction {
  return {
    id: "tx-1",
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
    cardId: null,
    cardName: null,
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

function messageDetail(
  overrides: Partial<AiEmailMessageDetail> = {}
): AiEmailMessageDetail {
  return {
    id: "message-456",
    receivedAt: "2026-12-15T14:30:00.000Z",
    fromAddress: "avisos@banco.com",
    fromDomain: "banco.com",
    subject: "Cargo de tu tarjeta",
    processingStatus: "PROCESSED",
    contentFingerprint: "fingerprint",
    classificationProvider: null,
    classificationModel: null,
    userId: "user-1",
    connectionId: "conn-1",
    providerMessageId: "provider-1",
    providerThreadId: null,
    templateFingerprint: null,
    classification: null,
    classificationPath: null,
    createdAt: "2026-12-15T14:30:00.000Z",
    updatedAt: "2026-12-15T14:31:00.000Z",
    content: null,
    provenance: { observations: [], verifications: [] },
    classifications: [],
    ...overrides,
  }
}

async function renderTrace(
  metadata: Record<string, unknown> | null,
  queryClient?: QueryClient
): Promise<HTMLElement> {
  const client =
    queryClient ??
    new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    })
  await dom.render(
    createElement(
      QueryClientProvider,
      { client },
      createElement(
        TestNextRouter,
        null,
        createElement(TransactionSignalTrace, {
          transaction: transaction({ aiMetadata: metadata ?? undefined }),
        })
      )
    )
  )
  return dom.container
}

async function openTrace(container: HTMLElement): Promise<void> {
  const trigger = container.querySelector<HTMLButtonElement>(
    '[data-slot="collapsible-trigger"]'
  )
  assert.ok(trigger)
  await act(async () => {
    trigger.click()
  })
  await dom.waitForScreen(() => {
    assert.ok(container.textContent?.includes("Correo de origen"))
  })
}

describe("TransactionSignalTrace", () => {
  it("arranca cerrada, sin Señal del correo, y al abrir muestra el correo útil enlazado", async () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    })
    client.setQueryData(
      ["intelligence", "message", "message-456"],
      messageDetail()
    )
    const container = await renderTrace(
      {
        signalId: "signal-123",
        sourceEmailMessageId: "message-456",
      },
      client
    )
    const trigger = container.querySelector<HTMLButtonElement>(
      '[data-slot="collapsible-trigger"]'
    )
    assert.ok(trigger)
    assert.equal(trigger.getAttribute("aria-expanded"), "false")
    assert.match(container.textContent ?? "", /Trazabilidad/)
    assert.doesNotMatch(container.textContent ?? "", /Señal del correo/)
    assert.doesNotMatch(container.textContent ?? "", /Correo de origen/)

    await openTrace(container)

    const text = container.textContent ?? ""
    assert.match(text, /Correo de origen/)
    assert.match(text, /Cargo de tu tarjeta/)
    assert.match(text, /avisos@banco\.com/)
    assert.match(
      text,
      new RegExp(
        formatDateTime("2026-12-15T14:30:00.000Z", "es-DO").replace(
          /[.*+?^${}()|[\]\\]/g,
          "\\$&"
        )
      )
    )
    assert.match(text, /Ver correo/)
    assert.doesNotMatch(text, /message-456/)
    assert.doesNotMatch(text, /Señal del correo/)
    assert.doesNotMatch(text, /ID signal-123/)
    assert.ok(container.querySelector(".lucide-chevron-right"))
    assert.ok(container.querySelector(".lucide-mail"))
    const link = container.querySelector<HTMLAnchorElement>(
      'a[href^="/intelligence?sheet=intelligence-message"]'
    )
    assert.ok(link)
    assert.match(
      link.getAttribute("href") ?? "",
      /sheetId=message-456&returnToTransactionId=tx-1/
    )
  })

  it("mientras carga muestra un placeholder sin el id crudo", async () => {
    fetchImpl = (() => new Promise<Response>(() => {})) as typeof fetch
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: 0 } },
    })
    const container = await renderTrace(
      { sourceEmailMessageId: "message-456" },
      client
    )
    await openTrace(container)

    await dom.waitForScreen(() => {
      assert.ok(container.querySelector('[data-slot="skeleton"]'))
    })
    const text = container.textContent ?? ""
    assert.match(text, /Ver correo/)
    assert.doesNotMatch(text, /message-456/)
  })

  it("si el correo falla muestra un fallback digno y conserva el enlace", async () => {
    fetchImpl = (() =>
      Promise.resolve(
        new Response(JSON.stringify({ message: "No encontrado" }), {
          status: 404,
          headers: { "Content-Type": "application/json" },
        })
      )) as typeof fetch
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: 0 } },
    })
    const container = await renderTrace(
      { sourceEmailMessageId: "message-456" },
      client
    )
    await openTrace(container)

    await dom.waitForScreen(() => {
      assert.match(container.textContent ?? "", /No se pudo cargar el correo/)
    })
    const text = container.textContent ?? ""
    assert.match(text, /Ver correo/)
    assert.doesNotMatch(text, /message-456/)
    assert.ok(
      container.querySelector(
        'a[href^="/intelligence?sheet=intelligence-message"]'
      )
    )
  })

  it("sin correo muestra No disponible sin una card clickeable", async () => {
    const container = await renderTrace({ signalId: "signal-123" })
    await openTrace(container)

    const text = container.textContent ?? ""
    assert.match(text, /Correo de origen/)
    assert.match(text, /No disponible/)
    assert.doesNotMatch(text, /Ver correo/)
    assert.doesNotMatch(text, /Señal del correo/)
    assert.equal(container.querySelector('a[href^="/intelligence"]'), null)
    assert.equal(container.querySelectorAll("button").length, 1)
  })

  it("con solo correo mantiene el enlace sin mostrar la señal", async () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    })
    client.setQueryData(
      ["intelligence", "message", "message-456"],
      messageDetail()
    )
    const container = await renderTrace(
      { sourceEmailMessageId: "message-456" },
      client
    )
    await openTrace(container)

    const text = container.textContent ?? ""
    assert.match(text, /Correo de origen/)
    assert.match(text, /Cargo de tu tarjeta/)
    assert.match(text, /Ver correo/)
    assert.doesNotMatch(text, /Señal del correo/)
    assert.ok(
      container.querySelector(
        'a[href^="/intelligence?sheet=intelligence-message"]'
      )
    )
  })

  it("no renderiza nada sin señal ni correo", async () => {
    const container = await renderTrace(null)
    assert.equal(container.textContent, "")
  })
})
