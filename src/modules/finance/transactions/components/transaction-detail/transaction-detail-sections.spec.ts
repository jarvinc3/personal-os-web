import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceCard,
  FinanceTransaction,
} from "@/src/modules/finance/shared/types/entities.types"
import { TransactionDetailSections } from "@/src/modules/finance/transactions/components/transaction-detail/transaction-detail-sections"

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

const CARD_HREF = "/finance/institutions/inst-1/cards/card-1"
const ACCOUNT_HREF = "/finance/institutions/inst-1/accounts/acc-1"

describe("TransactionDetailSections", () => {
  it("muestra la tarjeta compacta bajo la cabecera y enlaza a su detalle", () => {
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
    assert.ok(html.indexOf(CARD_HREF) < html.indexOf("Movimiento"))
  })

  it("muestra la cuenta compacta con su ruta de institución cuando no hay tarjeta", () => {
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
    assert.ok(html.indexOf(ACCOUNT_HREF) < html.indexOf("Movimiento"))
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

    assert.match(html, /Tarjeta/)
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

    assert.match(html, /Cuenta/)
    assert.match(html, /Ahorros/)
    assert.doesNotMatch(html, /href="\/finance\//)
  })

  it("no muestra producto cuando el movimiento no tiene producto ni nombres", () => {
    const html = renderSections()

    assert.doesNotMatch(html, /Tarjeta/)
    assert.doesNotMatch(html, /Cuenta/)
    assert.doesNotMatch(html, /href="\/finance\//)
  })

  it("en una transferencia omite la tarjeta extra y deja origen y destino en Transferencia", () => {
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
      }),
      account,
      accounts: [account, cashAccount],
      cards: [card],
    })

    assert.match(html, /Transferencia/)
    assert.doesNotMatch(html, /Pago de tarjeta/)
    assert.match(html, /Ahorros/)
    assert.match(html, /Efectivo/)
    assert.doesNotMatch(html, /Tarjeta/)
    assert.doesNotMatch(html, /Detalles/)
    assert.doesNotMatch(html, /href="\/finance\//)
  })

  it("un pago de tarjeta muestra Pago de tarjeta, la ruta y la cuenta origen con la tarjeta destino", () => {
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

    assert.equal(html.match(/Pago de tarjeta/g)?.length, 3)
    assert.equal(html.match(/Ahorros → Visa Premia/g)?.length, 2)
    assert.ok((html.match(/Ahorros/g)?.length ?? 0) >= 3)
    assert.ok((html.match(/Visa Premia/g)?.length ?? 0) >= 3)
    assert.match(html, /Ruta/)
    assert.match(html, /Tipo/)
    assert.doesNotMatch(html, /Transferencia/)
    assert.doesNotMatch(html, /Detalles/)
  })
})
