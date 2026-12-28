import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { createElement } from "react"

import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceCategory,
  FinanceMerchant,
  FinanceReceivable,
  FinanceSavingsGoal,
  FinanceTransaction,
} from "@/src/modules/finance/shared/types/entities.types"
import { TransactionPlanningField } from "@/src/modules/finance/transactions/components/transaction-detail/transaction-detail-links"
import type { TransactionLinkedPlanning } from "@/src/modules/finance/transactions/hooks/use-transaction-detail"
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

const goal: FinanceSavingsGoal = {
  id: "goal-1",
  name: "Viaje",
  description: null,
  targetAmount: "1000.00",
  currentAmount: "250.00",
  currency: "DOP",
  targetDate: null,
  accountId: null,
  mode: "EARMARK",
  spendReducesProgress: false,
  isCompleted: false,
  completedAt: null,
}

const receivable: FinanceReceivable = {
  id: "rec-1",
  debtorName: "Keury Collado",
  description: null,
  amount: "10000.00",
  paidAmount: "5000.00",
  creditBalance: "0",
  writtenOffAmount: "0",
  writtenOffAt: null,
  currency: "DOP",
  dueDate: null,
  status: "PARTIAL",
}

function linkedPlanning(
  overrides: Partial<TransactionLinkedPlanning> = {}
): TransactionLinkedPlanning {
  return {
    pending: false,
    goal: null,
    receivable: null,
    loan: null,
    institution: null,
    ...overrides,
  }
}

type PlanningProps = Parameters<typeof TransactionPlanningField>[0]

async function renderPlanning(
  overrides: Partial<PlanningProps> = {}
): Promise<HTMLElement> {
  await dom.render(
    createElement(TransactionPlanningField, {
      transaction: transaction(),
      display,
      linkedPlanning: null,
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

  it("con vínculo muestra la sección Planificación y la card de la meta", async () => {
    const container = await renderPlanning({
      transaction: transaction({
        planningLink: {
          kind: "SAVINGS_CONTRIBUTION",
          targetId: "alloc-1",
          label: "Meta: Viaje",
        },
      }),
      linkedPlanning: linkedPlanning({ goal }),
    })

    assert.match(container.textContent ?? "", /Planificación/)
    assert.match(container.textContent ?? "", /Viaje/)
    assert.ok(
      container.querySelector('a[href="/finance/savings-goals/goal-1"]')
    )
    const unlink = [...container.querySelectorAll("button")].find((button) =>
      /Quitar vínculo/.test(button.textContent ?? "")
    )
    assert.ok(unlink)
    assert.match(unlink.getAttribute("aria-label") ?? "", /Meta: Viaje/)
    assert.doesNotMatch(
      container.textContent ?? "",
      /Vincular a cuota, cobro o meta/
    )
  })

  it("con vínculo el botón de la sección abre la confirmación para quitarlo", async () => {
    let opened = 0
    const container = await renderPlanning({
      transaction: transaction({
        planningLink: {
          kind: "RECEIVABLE_PAYMENT",
          targetId: "pay-1",
          label: "Cobro: Keury Collado",
        },
      }),
      linkedPlanning: linkedPlanning({ receivable }),
      onOpenUnlink: () => {
        opened += 1
      },
    })
    const unlink = [...container.querySelectorAll("button")].find((button) =>
      /Quitar vínculo/.test(button.textContent ?? "")
    )

    assert.ok(unlink)
    assert.ok(unlink.querySelector(".lucide-unlink"))
    unlink.click()
    assert.equal(opened, 1)
  })

  it("deshabilita Quitar vínculo mientras se está quitando", async () => {
    const container = await renderPlanning({
      transaction: transaction({
        planningLink: {
          kind: "SAVINGS_CONTRIBUTION",
          targetId: "alloc-1",
          label: "Meta: Viaje",
        },
      }),
      linkedPlanning: linkedPlanning({ goal }),
      unlinking: true,
    })
    const unlink = [...container.querySelectorAll("button")].find((button) =>
      /Quitar vínculo/.test(button.textContent ?? "")
    )

    assert.ok(unlink)
    assert.equal(unlink.disabled, true)
  })

  it("con vínculo a un cobro muestra la card del deudor", async () => {
    const container = await renderPlanning({
      transaction: transaction({
        type: "CREDIT",
        planningLink: {
          kind: "RECEIVABLE_PAYMENT",
          targetId: "pay-1",
          label: "Cobro: Keury Collado",
        },
      }),
      linkedPlanning: linkedPlanning({ receivable }),
    })

    assert.match(container.textContent ?? "", /Planificación/)
    assert.match(container.textContent ?? "", /Keury Collado/)
    assert.ok(container.querySelector('a[href="/finance/receivables/rec-1"]'))
    assert.match(container.textContent ?? "", /Quitar vínculo/)
  })

  it("mientras resuelve el vínculo muestra el esqueleto de la card", async () => {
    const container = await renderPlanning({
      transaction: transaction({
        planningLink: {
          kind: "SAVINGS_CONTRIBUTION",
          targetId: "alloc-1",
          label: "Meta: Viaje",
        },
      }),
      linkedPlanning: linkedPlanning({ pending: true }),
    })

    assert.match(container.textContent ?? "", /Planificación/)
    assert.ok(container.querySelector('[data-slot="skeleton"]'))
    assert.equal(
      container.querySelector('a[href="/finance/savings-goals/goal-1"]'),
      null
    )
  })

  it("si no encuentra la entidad vinculada muestra la etiqueta del vínculo", async () => {
    const container = await renderPlanning({
      transaction: transaction({
        planningLink: {
          kind: "RECEIVABLE_PAYMENT",
          targetId: "pay-1",
          label: "Cobro: Keury Collado",
        },
      }),
      linkedPlanning: linkedPlanning(),
    })

    assert.match(container.textContent ?? "", /Planificación/)
    assert.match(container.textContent ?? "", /Cobro: Keury Collado/)
    assert.equal(container.querySelector("a[href^='/finance/']"), null)
  })
})
