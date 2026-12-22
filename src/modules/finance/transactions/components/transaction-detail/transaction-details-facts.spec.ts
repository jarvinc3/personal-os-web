import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { createElement } from "react"

import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceCategory,
  FinanceMerchant,
  FinanceTransaction,
} from "@/src/modules/finance/shared/types/entities.types"
import { TransactionPlanningField } from "@/src/modules/finance/transactions/components/transaction-detail/transaction-detail-links"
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
  icon: "🛒",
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
    ...overrides,
  }
  await dom.render(createElement(details.TransactionDetailsFacts, props))
  return dom.container
}

describe("TransactionDetailsFacts", () => {
  it("muestra Tarjeta o cuenta, Comercio y Categoría en orden con cards de entidad", async () => {
    const container = await renderDetails({
      product: { kind: "name", label: "Tarjeta", name: "Visa Premia" },
    })
    const text = container.textContent ?? ""

    assert.match(text, /Tarjeta o cuenta/)
    assert.match(text, /Visa Premia/)
    assert.match(text, /Comercio/)
    assert.match(text, /Súper Ejemplo/)
    assert.match(text, /Categoría/)
    assert.match(text, /Súper/)
    assert.ok(text.indexOf("Comercio") < text.indexOf("Categoría"))
    assert.ok(container.querySelector('a[href="/finance/merchants/mer-1"]'))
    const categoryCard = container.querySelector('[data-slot="item"]')
    assert.ok(categoryCard)
    assert.match(categoryCard.textContent ?? "", /🛒/)
    assert.match(categoryCard.getAttribute("style") ?? "", /color-mix/)
    assert.match(categoryCard.className, /rounded-2xl/)
    assert.match(categoryCard.className, /border-border/)
    assert.match(categoryCard.className, /bg-muted\/60/)
    assert.equal(container.querySelector(".h-7.rounded-full"), null)
  })

  it("sin categoría pinta la card canónica Sin categoría con TagsIcon", async () => {
    const container = await renderDetails({
      transaction: transaction({ categoryId: null }),
    })
    const text = container.textContent ?? ""

    assert.match(text, /Sin categoría/)
    const categoryCard = container.querySelector('[data-slot="item"]')
    assert.ok(categoryCard)
    assert.match(categoryCard.textContent ?? "", /Sin categoría/)
    assert.ok(categoryCard.querySelector(".lucide-tags"))
    assert.match(categoryCard.className, /rounded-2xl/)
    assert.match(categoryCard.className, /border-border/)
    assert.match(categoryCard.className, /bg-muted\/60/)
    assert.equal(container.querySelector(".h-7.rounded-full"), null)
  })

  it("envuelve en Card los textos de respaldo y no las cards de entidad", async () => {
    const container = await renderDetails({
      transaction: transaction({
        categoryId: null,
        accountId: null,
        accountName: null,
        cardId: null,
        cardName: null,
        merchant: null,
        merchantName: null,
      }),
      product: null,
      merchant: null,
    })
    const cards = Array.from(
      container.querySelectorAll<HTMLElement>('[data-slot="card"]')
    )
    assert.ok(cards.length >= 2)
    for (const box of cards) {
      assert.match(box.className, /border-border/)
      assert.match(box.className, /bg-muted\/50/)
      assert.match(box.className, /p-3/)
      assert.doesNotMatch(box.textContent ?? "", /Tarjeta o cuenta|Comercio/)
    }
    const text = container.textContent ?? ""
    assert.match(text, /Tarjeta o cuenta/)
    assert.match(text, /Comercio/)
    const labels = Array.from(container.querySelectorAll("span")).filter(
      (span) => span.textContent === "Tarjeta o cuenta"
    )
    assert.equal(labels.length, 1)
    assert.equal(
      labels[0]?.closest('[data-slot="card"]'),
      null,
      "la etiqueta debe quedar fuera de la card"
    )
    assert.ok(container.querySelector('[data-slot="item"]'))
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
})

type PlanningProps = Parameters<typeof TransactionPlanningField>[0]

async function renderPlanning(
  overrides: Partial<PlanningProps> = {}
): Promise<HTMLElement> {
  await dom.render(
    createElement(TransactionPlanningField, {
      transaction: transaction(),
      unlinking: false,
      onOpenLink: () => {},
      onOpenUnlink: () => {},
      ...overrides,
    })
  )
  return dom.container
}

describe("TransactionPlanningField", () => {
  it("sin vínculo muestra solo el botón Vincular con icono y abre el vínculo", async () => {
    let linked = 0
    const container = await renderPlanning({
      onOpenLink: () => {
        linked += 1
      },
    })
    const button = container.querySelector("button")

    assert.ok(button)
    assert.match(button.textContent ?? "", /Vincular a cuota, cobro o meta/)
    assert.ok(button.querySelector(".lucide-link"))
    assert.doesNotMatch(container.textContent ?? "", /Planificación/)
    assert.equal(container.querySelector('[data-slot="card"]'), null)
    button.click()
    assert.equal(linked, 1)
  })

  it("con vínculo muestra solo el botón para quitarlo y nombra la etiqueta", async () => {
    let unlinked = 0
    const container = await renderPlanning({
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
    const button = container.querySelector("button")

    assert.ok(button)
    assert.match(button.textContent ?? "", /Quitar vínculo/)
    assert.ok(button.querySelector(".lucide-unlink"))
    assert.match(button.className, /\bw-full\b/)
    assert.match(button.className, /sm:w-fit/)
    assert.match(button.className, /\bh-10\b/)
    assert.doesNotMatch(button.className, /\bh-7\b/)
    assert.match(button.getAttribute("aria-label") ?? "", /Meta viaje/)
    assert.match(button.getAttribute("title") ?? "", /Meta viaje/)
    assert.doesNotMatch(container.textContent ?? "", /Planificación/)
    assert.equal(container.querySelector('[data-slot="card"]'), null)
    button.click()
    assert.equal(unlinked, 1)
  })

  it("deshabilita Quitar vínculo mientras se está quitando", async () => {
    const container = await renderPlanning({
      transaction: transaction({
        planningLink: {
          kind: "SAVINGS_CONTRIBUTION",
          targetId: "goal-1",
          label: "Meta viaje",
        },
      }),
      unlinking: true,
    })
    const button = container.querySelector("button")

    assert.ok(button)
    assert.equal(button.disabled, true)
  })
})
