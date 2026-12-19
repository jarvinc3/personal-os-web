import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { ImportReviewResolutionFields } from "@/src/modules/finance/imports-review/components/import-review-resolution-fields"
import { resolveImportReviewPlan } from "@/src/modules/finance/imports-review/lib/import-review-actions"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceCard,
  FinanceTransaction,
} from "@/src/modules/finance/shared/types/entities.types"

const DISPLAY: FinanceMoneyDisplay = {
  currency: "DOP",
  showCents: false,
  compactNumbers: false,
  locale: "es-DO",
}

const ACCOUNT: FinanceAccount = {
  id: "account-1",
  institutionId: "institution-1",
  institutionName: "Banco",
  name: "Cuenta corriente",
  type: "CHECKING",
  currency: "DOP",
  accountNumberLast4: "1234",
  balance: "1000.00",
  earmarkedAmount: "0.00",
  freeBalance: "1000.00",
  color: null,
  isActive: true,
  createdAt: "2026-12-01T12:00:00.000Z",
  updatedAt: "2026-12-01T12:00:00.000Z",
}

const CARD: FinanceCard = {
  id: "card-1",
  institutionId: "institution-1",
  institutionName: "Banco",
  accountId: null,
  accountName: null,
  name: "Visa Oro",
  type: "CREDIT",
  network: "VISA",
  lastFour: "4242",
  statementClosingDay: null,
  paymentDueDay: null,
  nextStatementDate: null,
  nextPaymentDueDate: null,
  color: "#111111",
  isActive: true,
  balances: [],
}

const ORIGINAL_TRANSACTION: FinanceTransaction = {
  id: "tx-original",
  type: "DEBIT",
  status: "CONFIRMED",
  editable: "FULL",
  amount: "1500.00",
  currency: "DOP",
  ledgerAmount: "1500.00",
  ledgerCurrency: "DOP",
  amountBaseCurrency: "1500.00",
  exchangeRate: null,
  accountId: "account-1",
  accountName: "Cuenta corriente",
  cardId: null,
  cardName: null,
  categoryId: null,
  merchant: "Compra original",
  merchantName: "Compra original",
  notes: null,
  source: null,
  transactionDate: "2026-11-09T12:00:00.000Z",
  description: null,
  transferGroupId: null,
  transferToAccountId: null,
  transferToAccountName: null,
  transferToCardId: null,
  transferToCardName: null,
}

function renderFields(input: {
  reason: string | null
  date?: string
  disabled?: boolean
  originalTransaction?: FinanceTransaction | null
}): string {
  const noop = () => {}
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return renderToStaticMarkup(
    createElement(
      QueryClientProvider,
      { client: queryClient },
      createElement(ImportReviewResolutionFields, {
        plan: resolveImportReviewPlan(input.reason),
        values: {
          date: input.date ?? "",
          destination: "",
          card: "",
          account: "",
          originalTransaction: input.originalTransaction ?? null,
          onDateChange: noop,
        },
        actions: {
          openDestination: noop,
          openCard: noop,
          openAccount: noop,
          openOriginal: noop,
        },
        catalog: { accounts: [ACCOUNT], cards: [CARD], categories: [] },
        display: DISPLAY,
        disabled: input.disabled ?? false,
      })
    )
  )
}

describe("ImportReviewResolutionFields", () => {
  it("pide cuenta o tarjeta para un destino ausente", () => {
    const html = renderFields({ reason: "NO_LEDGER_TARGET" })

    assert.match(html, /Cuenta o tarjeta/)
    assert.match(html, /Elige cuenta o tarjeta/)
  })

  it("pide la tarjeta cuando el motivo es del pago de tarjeta", () => {
    const html = renderFields({ reason: "CARD_PAYMENT_CARD_NOT_FOUND" })

    assert.match(html, /Tarjeta de crédito/)
    assert.match(html, /Elige la tarjeta/)
  })

  it("pide la cuenta cuando el motivo es de cuenta", () => {
    const html = renderFields({
      reason: "CARD_PAYMENT_SOURCE_ACCOUNT_NOT_FOUND",
    })

    assert.match(html, /Cuenta/)
    assert.match(html, /Elige la cuenta/)
  })

  it("deja opcionales tarjeta y cuenta al confirmar un pago", () => {
    const html = renderFields({
      reason: "CARD_PAYMENT_NOT_CONFIRMED",
      disabled: true,
    })

    assert.match(html, /Tarjeta de crédito/)
    assert.match(html, /Cuenta de origen/)
    assert.match(html, /La del correo si no eliges/)
    assert.match(html, /se usan los últimos 4 dígitos del correo/)
  })

  it("muestra la fecha de la operación para los motivos de fecha", () => {
    const withDate = renderFields({
      reason: "TRANSACTION_DATE_SUGGESTED",
      date: "2026-11-10",
    })
    const withoutDate = renderFields({ reason: "TRANSACTION_DATE_MISSING" })

    assert.match(withDate, /Fecha de la operación/)
    assert.match(withDate, /10 nov 2026/)
    assert.match(withoutDate, /Elegir fecha/)
  })

  it("pide el movimiento original para un reverso", () => {
    const html = renderFields({ reason: "REVERSAL_ORIGINAL_AMBIGUOUS" })

    assert.match(html, /Movimiento original/)
    assert.match(html, /Elige el movimiento original/)
  })

  it("muestra el movimiento original elegido como fila compacta", () => {
    const html = renderFields({
      reason: "REVERSAL_ORIGINAL_AMBIGUOUS",
      originalTransaction: ORIGINAL_TRANSACTION,
    })

    assert.match(html, /Compra original/)
    assert.match(html, /1,500/)
    assert.doesNotMatch(html, /Elige el movimiento original/)
  })

  it("no pinta campos cuando el motivo no pide ninguno", () => {
    assert.equal(renderFields({ reason: "OTRO_MOTIVO" }), "")
  })
})
