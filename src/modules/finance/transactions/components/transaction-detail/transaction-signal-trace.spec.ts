import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { act, createElement } from "react"

import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import { TransactionSignalTrace } from "@/src/modules/finance/transactions/components/transaction-detail/transaction-signal-trace"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

let dom: Awaited<ReturnType<typeof installTestDom>>

before(async () => {
  dom = await installTestDom()
})

beforeEach(async () => {
  await dom.render(null)
})

after(async () => {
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

async function renderTrace(
  metadata: Record<string, unknown> | null
): Promise<HTMLElement> {
  await dom.render(
    createElement(TransactionSignalTrace, {
      transaction: transaction({ aiMetadata: metadata ?? undefined }),
    })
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
  it("arranca cerrada, sin Señal del correo, y al abrir muestra el correo enlazado", async () => {
    const container = await renderTrace({
      signalId: "signal-123",
      sourceEmailMessageId: "message-456",
    })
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
    assert.match(text, /message-456/)
    assert.match(text, /Ver correo/)
    assert.doesNotMatch(text, /Señal del correo/)
    assert.doesNotMatch(text, /ID signal-123/)
    const link = container.querySelector<HTMLAnchorElement>(
      'a[href^="/intelligence?sheet=intelligence-message"]'
    )
    assert.ok(link)
    assert.match(
      link.getAttribute("href") ?? "",
      /sheetId=message-456&returnToTransactionId=tx-1/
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
    const container = await renderTrace({ sourceEmailMessageId: "message-456" })
    await openTrace(container)

    const text = container.textContent ?? ""
    assert.match(text, /Correo de origen/)
    assert.match(text, /message-456/)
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
