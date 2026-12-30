import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { TransactionMovementRow } from "@/src/modules/finance/transactions/components/transaction-detail/transaction-movement-row"
import { transactionMovementModel } from "@/src/modules/finance/transactions/components/transaction-detail/movement/transaction-movement-model"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceCategory,
  FinanceTransaction,
} from "@/src/modules/finance/shared/types/entities.types"

const DISPLAY: FinanceMoneyDisplay = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "en-US",
}

function category(overrides: Partial<FinanceCategory> = {}): FinanceCategory {
  return {
    id: "cat-1",
    name: "Comida",
    icon: null,
    color: null,
    parentId: null,
    isSystem: false,
    type: "EXPENSE",
    createdAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  }
}

function transaction(
  overrides: Partial<FinanceTransaction> = {}
): FinanceTransaction {
  return {
    id: "tx-1",
    type: "DEBIT",
    status: "CONFIRMED",
    editable: "FULL",
    amount: "10",
    currency: "DOP",
    ledgerAmount: "10",
    ledgerCurrency: "DOP",
    amountBaseCurrency: "10",
    exchangeRate: null,
    accountId: "acc-1",
    accountName: null,
    cardId: null,
    cardName: null,
    categoryId: null,
    merchant: null,
    notes: null,
    source: "MANUAL",
    transactionDate: "2026-10-20T12:00:00.000Z",
    description: null,
    transferGroupId: null,
    transferToAccountId: null,
    transferToAccountName: null,
    transferToCardId: null,
    transferToCardName: null,
    ...overrides,
  }
}

function model(
  item: FinanceTransaction,
  categories: readonly FinanceCategory[] = [],
  instrument?: { accountId?: string; cardId?: string }
) {
  return transactionMovementModel({
    transaction: item,
    categories,
    display: DISPLAY,
    instrument,
  })
}

function descriptionHtml(item: FinanceTransaction): string | null {
  const { description } = model(item)
  if (description === undefined || description === null) {
    return null
  }
  return renderToStaticMarkup(createElement("div", null, description))
}

describe("transactionMovementModel", () => {
  it("toma el icono y el color de la categoria del movimiento", () => {
    const movement = model(transaction({ categoryId: "cat-1" }), [
      category({ icon: "comida", color: "#AA0000" }),
    ])

    assert.equal(movement.icon, "comida")
    assert.equal(movement.categoryColor, "#AA0000")
  })

  it("hereda icono y color del padre cuando la hija no los trae", () => {
    const movement = model(transaction({ categoryId: "cat-child" }), [
      category({ id: "cat-parent", icon: "pizza", color: "#00AA00" }),
      category({ id: "cat-child", parentId: "cat-parent" }),
    ])

    assert.equal(movement.icon, "pizza")
    assert.equal(movement.categoryColor, "#00AA00")
  })

  it("sin color ni icono se queda sin color de categoria", () => {
    const movement = model(transaction({ categoryId: "cat-1" }), [
      category({ icon: "   ", color: "  " }),
    ])

    assert.equal(movement.icon, undefined)
    assert.equal(movement.categoryColor, undefined)
  })

  it("un movimiento sin categoria se queda sin icono ni color", () => {
    const debit = model(transaction({ categoryId: null, type: "DEBIT" }), [
      category(),
    ])
    const credit = model(transaction({ categoryId: null, type: "CREDIT" }), [
      category(),
    ])

    assert.equal(debit.icon, undefined)
    assert.equal(credit.icon, undefined)
    assert.equal(debit.categoryColor, undefined)
  })

  it("con categoria conserva el color aunque el tipo sea gasto o ingreso", () => {
    const movement = model(
      transaction({ categoryId: "cat-1", type: "CREDIT" }),
      [category({ color: "#00AA00", type: "INCOME" })]
    )

    assert.equal(movement.categoryColor, "#00AA00")
  })

  it("una transferencia sin categoria se queda sin color de categoria", () => {
    const movement = model(
      transaction({
        type: "TRANSFER",
        categoryId: null,
        transferGroupId: "grp-1",
      })
    )

    assert.equal(movement.categoryColor, undefined)
  })

  it("la transferencia ignora la categoria y usa el sentido origen destino", () => {
    const movement = model(
      transaction({
        type: "TRANSFER",
        categoryId: "cat-1",
        accountName: "Ahorro",
        transferGroupId: "grp-1",
        transferToAccountName: "Corriente",
      }),
      [category({ icon: "comida", color: "#AA0000" })]
    )

    assert.equal(movement.isTransfer, true)
    assert.equal(movement.icon, undefined)
    assert.equal(movement.categoryColor, undefined)
    assert.equal(movement.title, "Ahorro → Corriente")
  })

  it("un pago de tarjeta usa la ruta de la cuenta a la tarjeta e ignora la categoria", () => {
    const movement = model(
      transaction({
        type: "CARD_PAYMENT",
        categoryId: "cat-1",
        accountName: "Cuenta BHD ****0016",
        transferGroupId: "grp-card",
        transferToCardId: "card-1",
        transferToCardName: "Visa Premia ****0016",
      }),
      [category({ icon: "comida", color: "#AA0000" })]
    )

    assert.equal(movement.isTransfer, true)
    assert.equal(movement.icon, undefined)
    assert.equal(movement.categoryColor, undefined)
    assert.equal(movement.title, "Cuenta BHD ****0016 → Visa Premia ****0016")
  })

  it("una transferencia entre monedas muestra la tasa del cambio", () => {
    const movement = model(
      transaction({
        type: "TRANSFER",
        transferGroupId: "grp-1",
        transferToCurrency: "USD",
        exchangeRate: "0.017",
      }),
      [],
      { accountId: "acc-1" }
    )

    assert.equal(movement.rateLabel, "1 DOP = 0.017 USD")
  })

  it("la transferencia sin instrumento no muestra tasa", () => {
    const movement = model(
      transaction({
        type: "TRANSFER",
        transferGroupId: "grp-1",
        transferToCurrency: "USD",
        exchangeRate: "0.017",
      })
    )

    assert.equal(movement.rateLabel, null)
  })

  it("el titulo cae del comercio al nombre de la cuenta y al texto generico", () => {
    assert.equal(
      model(transaction({ merchantName: "Colmado", merchant: "Otro" })).title,
      "Colmado"
    )
    assert.equal(
      model(transaction({ merchant: "Ferreteria" })).title,
      "Ferreteria"
    )
    assert.equal(model(transaction({ description: "Cafe" })).title, "Cafe")
    assert.equal(
      model(transaction({ accountName: "Cuenta sueldo" })).title,
      "Cuenta sueldo"
    )
    assert.equal(model(transaction()).title, "Movimiento")
  })

  it("marca el estado revertido y el inactivo", () => {
    const reversed = model(transaction({ status: "REVERSED" }))
    const cancelled = model(transaction({ status: "CANCELLED" }))

    assert.equal(reversed.isReversed, true)
    assert.equal(reversed.isInactive, true)
    assert.equal(cancelled.isReversed, false)
    assert.equal(cancelled.isInactive, true)
  })

  it("describe el instrumento cuando el movimiento lo tiene", () => {
    const html = descriptionHtml(
      transaction({
        accountName: "Cuenta sueldo",
        transactionDate: "2026-10-20T14:30:00.000Z",
      })
    )

    assert.ok(html)
    assert.match(html, /Cuenta sueldo/)
  })

  it("entrega la hora aparte y ya no la suma a la descripcion", () => {
    const item = transaction({
      accountName: "Cuenta sueldo",
      transactionDate: "2026-10-20T14:30:00.000Z",
    })
    const { timeLabel } = model(item)

    assert.ok(timeLabel)
    assert.match(timeLabel, /2:30/)
    assert.doesNotMatch(descriptionHtml(item) ?? "", /2:30/)
  })

  it("sin hora registrada no hay etiqueta de hora", () => {
    const movement = model(
      transaction({ transactionDate: "2026-10-20T00:00:00.000Z" })
    )

    assert.equal(movement.timeLabel, null)
  })

  it("suma la comision a la descripcion cuando la operacion la trae", () => {
    const html = descriptionHtml(
      transaction({
        legs: [
          transaction({
            id: "leg-fee",
            legRole: "FEE",
            amount: "1.25",
            currency: "USD",
          }),
        ],
      })
    )

    assert.ok(html)
    assert.match(html, /Comisión/)
    assert.match(html, /1\.25/)
  })

  it("sin instrumento ni comision no hay descripcion", () => {
    assert.equal(descriptionHtml(transaction({ accountName: null })), null)
  })

  it("una tarjeta sin cuenta tambien cuenta como instrumento", () => {
    const html = descriptionHtml(transaction({ cardName: "Visa" }))

    assert.ok(html)
    assert.match(html, /Visa/)
  })
})

function render(variant: "default" | "compact"): string {
  return renderToStaticMarkup(
    createElement(TransactionMovementRow, {
      transaction: transaction({
        categoryId: "cat-1",
        accountName: "Cuenta sueldo",
        merchant: "Colmado",
      }),
      categories: [category({ icon: "comida", color: "#00AA00" })],
      display: DISPLAY,
      variant,
    })
  )
}

describe("TransactionMovementRow", () => {
  it("tine el fondo con la categoria y el circulo del icono con el tipo", () => {
    const html = render("default")

    assert.match(html, /background-color:color-mix\(in srgb, #00AA00 32%/)
    assert.match(html, /border-color:var\(--destructive\)/)
    assert.doesNotMatch(html, /border-left/)
  })

  it("una transferencia sin categoria usa el fondo neutro y el monto azul", () => {
    const html = renderToStaticMarkup(
      createElement(TransactionMovementRow, {
        transaction: transaction({ type: "TRANSFER", transferGroupId: "g-1" }),
        categories: [],
        display: DISPLAY,
      })
    )

    assert.match(html, /var\(--foreground\) 12%, var\(--card\)/)
    assert.match(html, /tabular-nums text-info/)
  })

  it("la hora va en la columna del monto", () => {
    const [content, actions] = render("default").split(
      'data-slot="item-actions"'
    )

    assert.doesNotMatch(content ?? "", /12:00/)
    assert.match(actions ?? "", /12:00/)
  })

  it("la variante compacta no muestra la hora", () => {
    assert.doesNotMatch(render("compact"), /12:00/)
  })
})
