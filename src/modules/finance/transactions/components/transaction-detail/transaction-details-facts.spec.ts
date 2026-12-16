import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { act, createElement } from "react"

import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceCategory,
  FinanceMerchant,
  FinanceTransaction,
} from "@/src/modules/finance/shared/types/entities.types"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

type DetailsModule =
  typeof import("@/src/modules/finance/transactions/components/transaction-detail/transaction-details-facts")

let details: DetailsModule
let dom: Awaited<ReturnType<typeof installTestDom>>

before(async () => {
  dom = await installTestDom()
  details =
    await import("@/src/modules/finance/transactions/components/transaction-detail/transaction-details-facts")
})

beforeEach(async () => {
  await dom.render(null)
})

after(async () => {
  await dom?.cleanup()
})

const display: FinanceMoneyDisplay = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "es-DO",
}

const category: FinanceCategory = {
  id: "cat-1",
  name: "Súper",
  icon: null,
  color: "#16A34A",
  parentId: null,
  isSystem: false,
  type: "EXPENSE",
  createdAt: "2026-10-01T00:00:00.000Z",
}

const merchant: FinanceMerchant = {
  id: "mer-1",
  name: "Súper Ejemplo",
  normalizedKey: "super ejemplo",
  aliases: [],
  categoryId: category.id,
  categorySource: "USER",
  logoUrl: null,
  createdAt: "2026-10-01T00:00:00.000Z",
  monthSpend: "1200.00",
  monthMovements: 2,
}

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
    cardId: "card-1",
    cardName: "Visa Premia",
    categoryId: category.id,
    merchant: "Súper Ejemplo",
    merchantName: "Súper Ejemplo",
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

async function renderDetails({
  transaction: movement = transaction(),
  categories = [category],
  merchant: merchantSource = merchant,
}: {
  transaction?: FinanceTransaction
  categories?: readonly FinanceCategory[]
  merchant?: FinanceMerchant | null
} = {}): Promise<HTMLElement> {
  await dom.render(
    createElement(details.TransactionDetailsFacts, {
      transaction: movement,
      display,
      categories,
      merchant: merchantSource,
    })
  )
  const trigger = dom.container.querySelector<HTMLButtonElement>(
    '[data-slot="collapsible-trigger"]'
  )
  assert.ok(trigger, "no encontré el botón de Detalles")
  await act(async () => {
    trigger.click()
  })
  return dom.container
}

describe("TransactionDetailsFacts", () => {
  it("deja la categoría y el comercio, sin la cuenta ni la tarjeta", async () => {
    const container = await renderDetails()
    const text = container.textContent ?? ""

    assert.match(text, /Súper Ejemplo/)
    assert.ok(container.querySelector('a[href="/finance/merchants/mer-1"]'))
    assert.doesNotMatch(text, /Ahorros/)
    assert.doesNotMatch(text, /Visa Premia/)
    assert.doesNotMatch(text, /Tarjeta/)
    assert.doesNotMatch(text, /Cuenta/)
  })

  it("cuando el comercio no está cargado queda su nombre", async () => {
    const container = await renderDetails({
      transaction: transaction({
        categoryId: null,
        merchant: "Súper Ejemplo",
        merchantName: "Súper Ejemplo",
        cardId: null,
        cardName: null,
      }),
      merchant: null,
    })
    const text = container.textContent ?? ""

    assert.match(text, /Sin categoría/)
    assert.match(text, /Comercio/)
    assert.match(text, /Súper Ejemplo/)
    assert.equal(
      container.querySelector('a[href^="/finance/merchants/"]'),
      null
    )
    assert.doesNotMatch(text, /Ahorros/)
  })

  it("pinta el comercio cargado aunque no tenga categoría", async () => {
    const container = await renderDetails({
      transaction: transaction({ categoryId: null }),
      merchant: { ...merchant, categoryId: null },
    })
    const text = container.textContent ?? ""

    assert.match(text, /Sin categoría/)
    assert.match(text, /Súper Ejemplo/)
    assert.ok(container.querySelector('a[href="/finance/merchants/mer-1"]'))
  })
})
