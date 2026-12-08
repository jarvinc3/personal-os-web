import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { ProposalMatchedProduct } from "./proposal-matched-product.tsx"
import type {
  FinanceAccount,
  FinanceCard,
} from "@/src/modules/finance/shared/types/entities.types"

const display = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "es-DO",
}

const account: FinanceAccount = {
  id: "account-1",
  institutionId: "institution-bhd",
  institutionName: "BHD",
  name: "Ahorros",
  type: "SAVINGS",
  currency: "DOP",
  accountNumberLast4: "5678",
  balance: "100",
  earmarkedAmount: "0",
  freeBalance: "100",
  color: null,
  isActive: true,
  createdAt: "",
  updatedAt: "",
}

const card: FinanceCard = {
  id: "card-1",
  institutionId: "institution-bhd",
  institutionName: "BHD",
  accountId: null,
  accountName: null,
  name: "Visa",
  type: "CREDIT",
  network: "VISA",
  lastFour: "1234",
  statementClosingDay: null,
  paymentDueDay: null,
  nextStatementDate: null,
  nextPaymentDueDate: null,
  color: null,
  isActive: true,
  balances: [],
}

function renderMatched(
  props: Parameters<typeof ProposalMatchedProduct>[0]
): string {
  return renderToStaticMarkup(createElement(ProposalMatchedProduct, props))
}

describe("ProposalMatchedProduct", () => {
  it("muestra la cuenta existente y deja vincularla", () => {
    const html = renderMatched({
      matchedProduct: { id: "account-1", account, card: null },
      institutionName: "BHD",
      accounts: [account],
      display,
      isApproving: false,
      onLink: () => {},
    })

    assert.match(html, /Producto existente/)
    assert.match(html, /Ahorros/)
    assert.match(html, /BHD/)
    assert.match(html, /Vincular a producto existente/)
  })

  it("muestra la tarjeta existente", () => {
    const html = renderMatched({
      matchedProduct: { id: "card-1", account: null, card },
      institutionName: "BHD",
      accounts: [],
      display,
      isApproving: true,
      onLink: () => {},
    })

    assert.match(html, /Visa/)
    assert.match(html, /Vincular a producto existente/)
  })
})
