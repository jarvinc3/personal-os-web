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

  it("pinta el fondo de la card con el color de la categoría asignada", () => {
    const html = renderHeader({ ...transaction, categoryId: category.id }, [
      category,
    ])

    assert.match(html, /#16A34A/)
    assert.doesNotMatch(html, /var\(--destructive\)/)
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

  it("pinta el badge de estado con su icono y el color del estado", () => {
    const cases = [
      {
        status: "CONFIRMED" as const,
        icon: "lucide-circle-check",
        token: "--success",
        label: "Completado",
      },
      {
        status: "PENDING" as const,
        icon: "lucide-clock",
        token: "--warning",
        label: "Pendiente",
      },
      {
        status: "DECLINED" as const,
        icon: "lucide-circle-x",
        token: "--destructive",
        label: "Rechazado",
      },
      {
        status: "CANCELLED" as const,
        icon: "lucide-ban",
        token: "--muted-foreground",
        label: "Cancelado",
      },
      {
        status: "REVERSED" as const,
        icon: "lucide-undo-2",
        token: "--info",
        label: "Revertido",
      },
    ]

    for (const item of cases) {
      const html = renderHeader({ ...transaction, status: item.status })
      const badge = html.match(
        new RegExp(`<span[^>]*data-status="${item.status}"[^>]*>`)
      )
      assert.ok(badge, `falta el badge de ${item.status}`)
      assert.match(badge[0], new RegExp(item.token))
      assert.match(badge[0], /color-mix/)
      assert.doesNotMatch(badge[0], /bg-white\/15/)
      assert.match(html, new RegExp(item.icon))
      assert.match(html, new RegExp(item.label))
    }
  })

  it("deja que un título largo haga salto de línea sin truncarlo", () => {
    const longTitle =
      "Supermercado con un nombre muy largo que necesita varias líneas para verse completo"
    const html = renderHeader({ ...transaction, merchantName: longTitle })
    const titleMatch = html.match(/<p class="([^"]*)"[^>]*>Supermercado/)
    assert.ok(titleMatch, "falta el título principal")
    assert.doesNotMatch(titleMatch[1], /truncate/)
    assert.match(titleMatch[1], /wrap-anywhere/)
    assert.match(titleMatch[1], /whitespace-normal/)
    assert.match(html, new RegExp(longTitle))
    assert.match(html, /data-status="CONFIRMED"/)
    assert.match(html, /− DOP \$10\.00/)
  })

  it("parte una palabra muy larga sin desbordar", () => {
    const unbroken = `Comercio${"x".repeat(80)}`
    const html = renderHeader({ ...transaction, merchantName: unbroken })
    const titleMatch = html.match(/<p class="([^"]*)"[^>]*>Comercio/)
    assert.ok(titleMatch, "falta el título principal")
    assert.match(titleMatch[1], /wrap-anywhere/)
    assert.match(html, new RegExp(unbroken))
  })

  it("aplica el badge de estado igual en transferencias y pagos de tarjeta", () => {
    for (const movement of [
      { ...transaction, type: "TRANSFER" as const, transferGroupId: "tg-1" },
      {
        ...transaction,
        type: "CARD_PAYMENT" as const,
        transferGroupId: "tg-card",
        status: "PENDING" as const,
      },
    ]) {
      const html = renderHeader(movement)
      assert.match(html, /data-status=/)
      assert.match(html, /color-mix/)
      assert.match(html, /lucide-/)
    }
  })
})
