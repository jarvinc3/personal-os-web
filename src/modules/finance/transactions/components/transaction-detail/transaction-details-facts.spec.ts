import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { createElement } from "react"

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

type DetailsProps = Parameters<DetailsModule["TransactionDetailsFacts"]>[0]

async function renderDetails(
  overrides: Partial<DetailsProps> = {}
): Promise<HTMLElement> {
  const props: DetailsProps = {
    transaction: transaction(),
    display,
    categories: [category],
    accounts: [],
    product: null,
    merchant,
    unlinking: false,
    onOpenLink: () => {},
    onOpenUnlink: () => {},
    ...overrides,
  }
  await dom.render(createElement(details.TransactionDetailsFacts, props))
  return dom.container
}

describe("TransactionDetailsFacts", () => {
  it("muestra Tarjeta o cuenta, Categoría y Comercio como campos con etiqueta arriba", async () => {
    const container = await renderDetails({
      product: { kind: "name", label: "Tarjeta", name: "Visa Premia" },
    })
    const text = container.textContent ?? ""

    assert.match(text, /Tarjeta o cuenta/)
    assert.match(text, /Visa Premia/)
    assert.match(text, /Categoría/)
    assert.match(text, /Súper/)
    assert.match(text, /Comercio/)
    assert.match(text, /Súper Ejemplo/)
    assert.ok(container.querySelector('a[href="/finance/merchants/mer-1"]'))
  })

  it("cuando el comercio no está cargado queda su nombre y Sin categoría", async () => {
    const container = await renderDetails({
      transaction: transaction({
        categoryId: null,
        merchant: "Súper Ejemplo",
        merchantName: "Súper Ejemplo",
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

  it("en un ingreso usa la etiqueta Origen", async () => {
    const container = await renderDetails({
      transaction: transaction({ type: "CREDIT" }),
    })
    const text = container.textContent ?? ""

    assert.match(text, /Origen/)
    assert.doesNotMatch(text, /Comercio/)
  })

  it("muestra el botón para vincular y llama a onOpenLink", async () => {
    let linked = 0
    const container = await renderDetails({
      onOpenLink: () => {
        linked += 1
      },
    })
    const button = Array.from(container.querySelectorAll("button")).find(
      (item) => item.textContent?.includes("Vincular a cuota, cobro o meta")
    )
    assert.ok(button)
    button.click()

    assert.match(container.textContent ?? "", /Planificación/)
    assert.equal(linked, 1)
  })

  it("muestra el vínculo existente y permite quitarlo", async () => {
    let unlinked = 0
    const container = await renderDetails({
      transaction: transaction({
        planningLink: {
          kind: "SAVINGS_CONTRIBUTION",
          targetId: "goal-1",
          label: "Meta viaje",
        },
      }),
      onOpenUnlink: () => {
        unlinked += 1
      },
    })
    const button = Array.from(container.querySelectorAll("button")).find(
      (item) => item.textContent?.includes("Quitar vínculo")
    )
    assert.ok(button)
    button.click()

    assert.match(container.textContent ?? "", /Meta viaje/)
    assert.equal(unlinked, 1)
  })

  it("deshabilita Quitar vínculo mientras se está quitando", async () => {
    const container = await renderDetails({
      transaction: transaction({
        planningLink: {
          kind: "SAVINGS_CONTRIBUTION",
          targetId: "goal-1",
          label: "Meta viaje",
        },
      }),
      unlinking: true,
    })
    const button = Array.from(container.querySelectorAll("button")).find(
      (item) => item.textContent?.includes("Quitar vínculo")
    )
    assert.ok(button)
    assert.equal(button.disabled, true)
  })
})
