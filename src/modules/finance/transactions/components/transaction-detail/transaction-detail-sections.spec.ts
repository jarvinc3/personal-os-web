import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceCard,
  FinanceCategory,
  FinanceMerchant,
  FinanceSavingsGoal,
  FinanceTransaction,
} from "@/src/modules/finance/shared/types/entities.types"
import { TransactionDetailSections } from "@/src/modules/finance/transactions/components/transaction-detail/transaction-detail-sections"
import type { TransactionLinkedPlanning } from "@/src/modules/finance/transactions/hooks/use-transaction-detail"

const display: FinanceMoneyDisplay = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "es-DO",
}

const account: FinanceAccount = {
  id: "acc-1",
  institutionId: "inst-1",
  institutionName: "Banco",
  institutionLogoUrl: null,
  name: "Ahorros",
  type: "SAVINGS",
  currency: "DOP",
  accountNumberLast4: "4821",
  balance: "1000.00",
  earmarkedAmount: "0.00",
  freeBalance: "1000.00",
  color: null,
  isActive: true,
  createdAt: "2026-10-01T00:00:00.000Z",
  updatedAt: "2026-10-01T00:00:00.000Z",
}

const cashAccount: FinanceAccount = {
  ...account,
  id: "acc-cash",
  institutionId: null,
  institutionName: null,
  name: "Efectivo",
  type: "CASH",
}

const card: FinanceCard = {
  id: "card-1",
  institutionId: "inst-1",
  institutionName: "Banco",
  institutionLogoUrl: null,
  networkLogoUrl: null,
  accountId: null,
  accountName: null,
  name: "Visa Premia",
  type: "CREDIT",
  network: "VISA",
  lastFour: "4242",
  statementClosingDay: null,
  paymentDueDay: null,
  nextStatementDate: null,
  nextPaymentDueDate: null,
  color: null,
  isActive: true,
  balances: [],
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

const linkedGoal: TransactionLinkedPlanning = {
  pending: false,
  goal,
  receivable: null,
  loan: null,
  institution: null,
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
    accountId: null,
    accountName: null,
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
    transferToAmount: null,
    transferToCurrency: null,
    ...overrides,
  }
}

type SectionsOverrides = Partial<
  Parameters<typeof TransactionDetailSections>[0]
>

function renderSections(overrides: SectionsOverrides = {}): string {
  const props = {
    transaction: transaction(),
    display,
    categories: [],
    accounts: [],
    cards: [],
    account: null,
    card: null,
    merchant: null,
    linkedPlanning: null,
    unlinking: false,
    merging: false,
    markingNotDuplicate: false,
    onOpenLink: () => {},
    onOpenUnlink: () => {},
    onOpenMerge: () => {},
    onMarkNotDuplicate: () => {},
    onOpenOriginal: () => {},
    ...overrides,
  }
  const queryClient = new QueryClient()
  return renderToStaticMarkup(
    createElement(
      QueryClientProvider,
      { client: queryClient },
      createElement(TransactionDetailSections, props)
    )
  )
}

function boxedFieldClasses(html: string, label: string): string {
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  const match = html.match(
    new RegExp(
      `<span[^>]*>${escaped}</span>\\s*<div[^>]*data-slot="card"[^>]*class="([^"]+)"`
    )
  )
  assert.ok(match, `${label} debería ir fuera y encima de una Card`)
  return match[1]
}

const CARD_HREF = "/finance/institutions/inst-1/cards/card-1"
const ACCOUNT_HREF = "/finance/institutions/inst-1/accounts/acc-1"

describe("TransactionDetailSections", () => {
  it("muestra la tarjeta compacta dentro de Movimiento y enlaza a su detalle", () => {
    const html = renderSections({
      transaction: transaction({
        cardId: card.id,
        cardName: card.name,
      }),
      card,
      cards: [card],
      accounts: [account],
    })

    assert.match(html, new RegExp(`href="${CARD_HREF}"`))
    assert.equal(html.split(CARD_HREF).length - 1, 1)
    assert.match(html, /Abrir Visa Premia/)
    assert.match(html, /Tarjeta o cuenta/)
    assert.ok(html.indexOf("Movimiento") < html.indexOf(CARD_HREF))
  })

  it("muestra la cuenta compacta con su ruta de institución dentro de Movimiento", () => {
    const html = renderSections({
      transaction: transaction({
        accountId: account.id,
        accountName: account.name,
      }),
      account,
      accounts: [account],
    })

    assert.match(html, new RegExp(`href="${ACCOUNT_HREF}"`))
    assert.match(html, /Ahorros/)
    assert.match(html, /Tarjeta o cuenta/)
    assert.ok(html.indexOf("Movimiento") < html.indexOf(ACCOUNT_HREF))
    assert.doesNotMatch(html, /\/cards\//)
  })

  it("enruta una cuenta sin institución al detalle de efectivo", () => {
    const html = renderSections({
      transaction: transaction({
        accountId: cashAccount.id,
        accountName: cashAccount.name,
      }),
      account: cashAccount,
      accounts: [account, cashAccount],
    })

    assert.match(html, /href="\/finance\/cash\/acc-cash"/)
    assert.match(html, /Efectivo/)
  })

  it("si la tarjeta no está cargada muestra su nombre sin enlace", () => {
    const html = renderSections({
      transaction: transaction({
        cardId: "card-missing",
        cardName: "Visa Premia",
      }),
    })

    assert.match(html, /Tarjeta o cuenta/)
    assert.match(html, /Visa Premia/)
    assert.doesNotMatch(html, /href="\/finance\//)
  })

  it("si la cuenta no está cargada muestra su nombre sin enlace", () => {
    const html = renderSections({
      transaction: transaction({
        accountId: "acc-missing",
        accountName: "Ahorros",
      }),
    })

    assert.match(html, /Tarjeta o cuenta/)
    assert.match(html, /Ahorros/)
    assert.doesNotMatch(html, /href="\/finance\//)
  })

  it("muestra el texto de respaldo cuando no hay producto ni nombres", () => {
    const html = renderSections()

    assert.match(html, /Tarjeta o cuenta/)
    assert.match(html, />—</)
    assert.doesNotMatch(html, /href="\/finance\//)
  })

  it("ordena Comercio/Origen antes que Categoría y deja la planificación al final, fuera de las secciones", () => {
    const html = renderSections({
      transaction: transaction({
        cardId: card.id,
        cardName: card.name,
        categoryId: category.id,
        merchant: merchant.name,
        merchantName: merchant.name,
        notes: "Notas guardadas",
        aiMetadata: { sourceEmailMessageId: "message-456" },
        planningLink: {
          kind: "SAVINGS_CONTRIBUTION",
          targetId: "alloc-1",
          label: "Meta: Viaje",
        },
      }),
      card,
      cards: [card],
      categories: [category],
      merchant,
      linkedPlanning: linkedGoal,
    })

    const labels = [
      "Tarjeta o cuenta",
      "Comercio",
      "Categoría",
      "Fecha",
      "Descripción",
      "Notas",
    ]
    let previous = -1
    for (const label of labels) {
      const index = html.indexOf(`>${label}<`)
      assert.ok(index > previous, `${label} debería ir en orden`)
      previous = index
    }

    assert.match(html, /Súper/)
    assert.match(html, /Súper Ejemplo/)
    assert.match(html, /href="\/finance\/merchants\/mer-1"/)
    assert.match(html, /data-slot="item"/)
    assert.match(html, />Planificación</)
    assert.doesNotMatch(html, /h-7 rounded-full/)
    assert.match(html, /Notas guardadas/)
    assert.match(html, /Compra de la semana/)
    assert.match(html, /Viaje/)
    assert.match(html, /href="\/finance\/savings-goals\/goal-1"/)
    assert.match(html, /Quitar vínculo/)
    assert.match(html, /aria-label="Quitar vínculo de Meta: Viaje"/)
    assert.ok(html.indexOf("Quitar vínculo") > html.indexOf("Planificación"))
    assert.ok(html.indexOf("Planificación") > html.indexOf("Trazabilidad"))
    assert.doesNotMatch(html, /Detalles/)
    assert.doesNotMatch(html, />Tipo</)
    assert.doesNotMatch(html, /En moneda base/)
  })

  it("envuelve Fecha, Descripción y Notas en Card con borde, fondo y padding", () => {
    const html = renderSections({
      transaction: transaction({
        description: "Compra de la semana",
        notes: "Notas guardadas",
      }),
    })

    for (const label of ["Fecha", "Descripción", "Notas"]) {
      const classes = boxedFieldClasses(html, label)
      assert.match(classes, /\bborder\b/)
      assert.match(classes, /border-border/)
      assert.match(classes, /bg-muted\/50/)
      assert.match(classes, /p-3/)
    }

    assert.match(html, /lucide-calendar/)
    assert.match(html, /lucide-file-text/)
    assert.match(html, /lucide-notebook-pen/)
  })

  it("pinta el fondo de la card con el color de la categoría asignada", () => {
    const html = renderSections({
      transaction: transaction({ categoryId: category.id }),
      categories: [category],
    })

    assert.match(html, /#16A34A/)
    assert.doesNotMatch(html, /var\(--destructive\)/)
  })

  it("en un ingreso etiqueta Origen y muestra los textos de respaldo", () => {
    const html = renderSections({
      transaction: transaction({
        type: "CREDIT",
        amount: "100.00",
        description: null,
        notes: null,
      }),
    })

    assert.match(html, /Ingreso/)
    assert.match(html, /Origen/)
    assert.doesNotMatch(html, />Comercio</)
    assert.match(html, /Sin categoría/)
    assert.match(html, /lucide-tags/)
    assert.match(html, /Sin comercio/)
    assert.match(html, /Vincular a cuota, cobro o meta/)
    assert.match(html, /Sin notas/)
    assert.match(html, />—</)
    assert.match(html, /var\(--success\)/)
    assert.doesNotMatch(html, />Planificación</)
  })

  it("una transferencia elimina Ruta y el Monto recibido duplicado sin mostrar planificación", () => {
    const html = renderSections({
      transaction: transaction({
        type: "TRANSFER",
        transferGroupId: "tg-1",
        accountId: account.id,
        accountName: account.name,
        transferToAccountId: cashAccount.id,
        transferToAccountName: cashAccount.name,
        transferToAmount: "10.00",
        transferToCurrency: "DOP",
        description: "Compra de dólares",
        notes: "Traspaso mensual",
      }),
      account,
      accounts: [account, cashAccount],
      cards: [card],
    })

    assert.match(html, /Transferencia/)
    assert.match(html, /var\(--info\)/)
    assert.match(html, /Origen/)
    assert.match(html, /Destino/)
    assert.doesNotMatch(html, />Ruta</)
    assert.equal(html.match(/Monto recibido/g)?.length, 1)
    assert.match(html, /Ahorros/)
    assert.match(html, /Efectivo/)
    assert.match(html, /Ahorros → Efectivo/)
    assert.match(html, /Compra de dólares/)
    assert.match(html, /Traspaso mensual/)
    assert.doesNotMatch(html, /Pago de tarjeta/)
    assert.doesNotMatch(html, /Tarjeta o cuenta/)
    assert.doesNotMatch(html, /Categoría/)
    assert.doesNotMatch(html, /Comercio/)
    assert.doesNotMatch(html, /Planificación/)
    assert.doesNotMatch(html, /Vincular a cuota|Quitar vínculo/)
    assert.doesNotMatch(html, /Detalles/)
    assert.doesNotMatch(html, />Tipo</)
    assert.doesNotMatch(html, /En moneda base/)
    assert.doesNotMatch(html, /href="\/finance\//)
  })

  it("una transferencia en otra moneda muestra la tasa estimada y su nota en Card", () => {
    const html = renderSections({
      transaction: transaction({
        type: "TRANSFER",
        transferGroupId: "tg-fx",
        accountId: account.id,
        accountName: account.name,
        transferToAccountId: cashAccount.id,
        transferToAccountName: cashAccount.name,
        currency: "USD",
        transferToCurrency: "DOP",
        exchangeRate: "58.5",
        transferEstimated: true,
        transferToAmount: "585.00",
        description: "Compra de dólares",
      }),
      account,
      accounts: [account, cashAccount],
    })

    assert.match(html, /Tasa estimada/)
    assert.match(html, /1 USD = 58\.5 DOP/)
    assert.match(html, /La tasa es la del día\./)
    assert.match(html, /Monto recibido/)
    const classes = boxedFieldClasses(html, "Tasa estimada")
    assert.match(classes, /\bborder\b/)
    assert.match(classes, /border-border/)
    assert.match(classes, /bg-muted\/50/)
    assert.match(classes, /p-3/)
  })

  it("un pago de tarjeta mantiene Monto, sin Ruta ni Monto recibido duplicado", () => {
    const html = renderSections({
      transaction: transaction({
        type: "CARD_PAYMENT",
        transferGroupId: "tg-card",
        accountId: account.id,
        accountName: account.name,
        transferToCardId: card.id,
        transferToCardName: card.name,
        transferToAmount: "10.00",
        transferToCurrency: "DOP",
        description: "Pago mensual",
      }),
      account,
      accounts: [account],
      cards: [card],
    })

    assert.match(html, /Pago de tarjeta/)
    assert.match(html, /var\(--info\)/)
    assert.match(html, /Ahorros → Visa Premia/)
    assert.match(html, /Origen/)
    assert.match(html, /Destino/)
    assert.match(html, /Monto/)
    assert.doesNotMatch(html, /Ruta/)
    assert.doesNotMatch(html, /Monto recibido/)
    assert.match(html, /Pago mensual/)
    assert.match(html, /Sin notas/)
    assert.ok((html.match(/Ahorros/g)?.length ?? 0) >= 2)
    assert.ok((html.match(/Visa Premia/g)?.length ?? 0) >= 2)
    assert.doesNotMatch(html, /Transferencia/)
    assert.doesNotMatch(html, /Detalles/)
    assert.doesNotMatch(html, /Tarjeta o cuenta/)
    assert.doesNotMatch(html, />Tipo</)
    assert.doesNotMatch(html, /En moneda base/)
  })

  it("muestra Trazabilidad como sección colapsable y cerrada por defecto cuando hay datos", () => {
    const html = renderSections({
      transaction: transaction({
        aiMetadata: {
          signalId: "signal-123",
          sourceEmailMessageId: "message-456",
        },
      }),
    })

    assert.match(html, /Trazabilidad/)
    assert.match(html, /data-slot="collapsible"/)
    assert.match(html, /data-closed=""/)
    assert.match(html, /aria-expanded="false"/)
    assert.match(html, /group\/summary/)
    assert.doesNotMatch(html, /Señal del correo/)
    assert.doesNotMatch(html, /Correo de origen/)
  })

  it("mantiene visible Trazabilidad cerrada con solo señal o solo correo", () => {
    const onlySignal = renderSections({
      transaction: transaction({
        aiMetadata: { signalId: "signal-123" },
      }),
    })
    assert.match(onlySignal, /Trazabilidad/)
    assert.match(onlySignal, /aria-expanded="false"/)
    assert.doesNotMatch(onlySignal, /Señal del correo/)
    assert.doesNotMatch(onlySignal, /Correo de origen/)

    const onlyEmail = renderSections({
      transaction: transaction({
        aiMetadata: { sourceEmailMessageId: "message-456" },
      }),
    })
    assert.match(onlyEmail, /Trazabilidad/)
    assert.match(onlyEmail, /aria-expanded="false"/)
    assert.doesNotMatch(onlyEmail, /Señal del correo/)
    assert.doesNotMatch(onlyEmail, /Correo de origen/)
  })

  it("oculta Trazabilidad cuando no hay señal ni correo de origen", () => {
    const html = renderSections()

    assert.doesNotMatch(html, /Trazabilidad/)
    assert.doesNotMatch(html, /Señal del correo/)
    assert.doesNotMatch(html, /Correo de origen/)
  })
})
