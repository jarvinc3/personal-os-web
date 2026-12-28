import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { createElement } from "react"

import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

type SheetModule =
  typeof import("@/src/modules/finance/transactions/components/transaction-detail/transaction-options-sheet")

let sheet: SheetModule
let dom: Awaited<ReturnType<typeof installTestDom>>

before(async () => {
  dom = await installTestDom()
  sheet =
    await import("@/src/modules/finance/transactions/components/transaction-detail/transaction-options-sheet")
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

function transaction(
  overrides: Partial<FinanceTransaction> = {}
): FinanceTransaction {
  return {
    id: "tx-1",
    type: "DEBIT",
    status: "PENDING",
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

function findButton(text: string): HTMLButtonElement | undefined {
  return Array.from(
    document.querySelectorAll<HTMLButtonElement>("button")
  ).find((button) => button.textContent?.includes(text))
}

async function renderSheet({
  movement = transaction(),
  onOpenLink = () => {},
  onOpenUnlink = () => {},
}: {
  movement?: FinanceTransaction
  onOpenLink?: () => void
  onOpenUnlink?: () => void
} = {}): Promise<void> {
  await dom.render(
    createElement(sheet.TransactionOptionsSheet, {
      transaction: movement,
      display,
      open: true,
      onOpenChange: () => {},
      onEdit: () => {},
      onOpenLink,
      onOpenUnlink,
      onAskConfirmation: () => {},
    })
  )
}

describe("TransactionOptionsSheet", () => {
  it("ofrece Vincular planificación junto a las opciones actuales y abre el vínculo", async () => {
    let linked = 0
    await renderSheet({
      onOpenLink: () => {
        linked += 1
      },
    })

    await dom.waitForScreen(() => {
      assert.ok(findButton("Vincular planificación"))
      assert.ok(findButton("Confirmar"))
      const remove = findButton("Eliminar")
      assert.ok(remove)
      assert.match(remove.className, /border-destructive/)
      assert.match(remove.className, /text-destructive/)
      assert.ok(
        document.querySelector('[data-slot="item-separator"]'),
        "falta el separador antes de Eliminar"
      )
      const footer = document.querySelector('[data-slot="drawer-footer"]')
      assert.ok(footer, "falta el pie de la hoja")
      assert.match(footer.className, /border-t/)
      assert.match(footer.className, /pt-3/)
    })
    findButton("Vincular planificación")?.click()

    assert.equal(linked, 1)
  })

  it("ofrece Quitar vínculo cuando el movimiento ya está vinculado", async () => {
    let unlinked = 0
    await renderSheet({
      movement: transaction({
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

    await dom.waitForScreen(() => {
      assert.ok(findButton("Quitar vínculo"))
    })
    findButton("Quitar vínculo")?.click()

    assert.equal(unlinked, 1)
  })
})
