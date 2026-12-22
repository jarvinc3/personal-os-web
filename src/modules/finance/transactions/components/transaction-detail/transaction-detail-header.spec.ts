import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { formatTransactionDate } from "@/src/modules/finance/shared/lib/ledger/transactions/transactions-query"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceCategory,
  FinanceTransaction,
} from "@/src/modules/finance/shared/types/entities.types"
import { TransactionDetailHeader } from "@/src/modules/finance/transactions/components/transaction-detail/transaction-detail-header"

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

const transaction: FinanceTransaction = {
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
}

function renderHeader(
  movement: FinanceTransaction = transaction,
  categories: readonly FinanceCategory[] = []
): string {
  return renderToStaticMarkup(
    createElement(TransactionDetailHeader, {
      transaction: movement,
      display,
      categories,
    })
  )
}

describe("TransactionDetailHeader", () => {
  it("muestra el tipo, pinta el fondo del gasto, quita la fecha y no repite el producto", () => {
    const html = renderHeader()
    const dateLabel = formatTransactionDate(
      transaction.transactionDate,
      "es-DO"
    )

    assert.match(html, /var\(--destructive\)/)
    assert.match(html, /Gasto/)
    assert.match(html, /Monto/)
    assert.match(html, /− DOP \$10\.00/)
    assert.ok(html.indexOf("Monto") < html.indexOf("DOP"))
    assert.doesNotMatch(html, new RegExp(dateLabel))
    assert.doesNotMatch(html, /Visa Premia/)
    assert.doesNotMatch(html, /Ahorros/)
    assert.match(html, /Completado/)
  })

  it("reemplaza el chip de categoría por el texto del tipo de movimiento", () => {
    const html = renderHeader({ ...transaction, categoryId: category.id }, [
      category,
    ])

    assert.match(html, /Gasto/)
    assert.doesNotMatch(html, /Súper/)
  })

  it("un pago de tarjeta muestra la ruta, el tipo, el fondo azul y conserva Monto", () => {
    const html = renderHeader({
      ...transaction,
      type: "CARD_PAYMENT",
      transferGroupId: "tg-card",
      cardId: null,
      cardName: null,
      accountId: "acc-1",
      accountName: "Cuenta BHD ****0016",
      transferToCardId: "card-1",
      transferToCardName: "Visa Premia ****0016",
      transferToAmount: "99.00",
      transferToCurrency: "DOP",
    })

    assert.match(html, /Cuenta BHD \*\*\*\*0016 → Visa Premia \*\*\*\*0016/)
    assert.match(html, /Pago de tarjeta/)
    assert.match(html, /var\(--info\)/)
    assert.match(html, />Monto</)
    assert.match(html, /DOP \$10\.00/)
    assert.doesNotMatch(html, /Monto recibido/)
    assert.doesNotMatch(html, /DOP \$99\.00/)
    assert.doesNotMatch(html, /Transferencia/)
  })

  it("una transferencia titula Monto recibido y usa el monto y la moneda recibidos", () => {
    const html = renderHeader({
      ...transaction,
      type: "TRANSFER",
      transferGroupId: "tg-1",
      amount: "100.00",
      currency: "USD",
      transferToAmount: "5850.00",
      transferToCurrency: "DOP",
    })

    assert.match(html, /Monto recibido/)
    assert.doesNotMatch(html, />Monto</)
    assert.match(html, /DOP \$5,850\.00/)
    assert.doesNotMatch(html, /USD \$100\.00/)
    assert.ok(html.indexOf("Monto recibido") < html.indexOf("DOP"))
  })

  it("una transferencia sin monto recibido usa el monto de la transacción", () => {
    const html = renderHeader({
      ...transaction,
      type: "TRANSFER",
      transferGroupId: "tg-1",
      status: "REVERSED",
      amount: "12.50",
      currency: "DOP",
    })

    assert.match(html, /Monto recibido/)
    assert.match(html, /DOP \$12\.50/)
    assert.match(html, /line-through/)
  })

  it("cambia el color según el tipo: ingreso verde, transferencia azul y reajuste ámbar", () => {
    assert.match(renderHeader({ ...transaction, type: "CREDIT" }), /Ingreso/)
    assert.match(
      renderHeader({ ...transaction, type: "CREDIT" }),
      /var\(--success\)/
    )
    assert.match(
      renderHeader({
        ...transaction,
        type: "TRANSFER",
        transferGroupId: "tg-1",
      }),
      /var\(--info\)/
    )
    assert.match(
      renderHeader({ ...transaction, type: "ADJUSTMENT" }),
      /Reajuste/
    )
    assert.match(
      renderHeader({ ...transaction, type: "ADJUSTMENT" }),
      /var\(--warning\)/
    )
  })

  it("un movimiento inactivo mantiene el monto tachado y atenuado", () => {
    const html = renderHeader({ ...transaction, status: "REVERSED" })

    assert.match(html, /Revertido/)
    assert.match(html, /line-through/)
  })
})
