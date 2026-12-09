import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { DestinationTrigger } from "@/src/modules/finance/shared/components/pickers/destination-trigger"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceCard,
} from "@/src/modules/finance/shared/types/entities.types"

const display: FinanceMoneyDisplay = {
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

function renderTrigger(input: {
  destination: string
  disabled: boolean
}): string {
  return renderToStaticMarkup(
    createElement(DestinationTrigger, {
      destination: input.destination,
      accounts: [ACCOUNT],
      cards: [CARD],
      display,
      disabled: input.disabled,
      onClick: () => {},
    })
  )
}

function buttonMarkup(markup: string): string {
  const match = markup.match(/<button[\s\S]*?>/)

  assert.ok(match, "el disparador debe ser un botón")
  return match[0]
}

describe("DestinationTrigger", () => {
  it("deshabilita de verdad la tarjeta elegida", () => {
    assert.match(
      buttonMarkup(
        renderTrigger({ destination: "card:card-1", disabled: true })
      ),
      /disabled/
    )
    assert.doesNotMatch(
      buttonMarkup(
        renderTrigger({ destination: "card:card-1", disabled: false })
      ),
      /disabled/
    )
  })

  it("deshabilita de verdad la cuenta elegida", () => {
    assert.match(
      buttonMarkup(
        renderTrigger({ destination: "account:account-1", disabled: true })
      ),
      /disabled/
    )
  })

  it("deshabilita el estado vacío", () => {
    assert.match(
      buttonMarkup(renderTrigger({ destination: "", disabled: true })),
      /disabled/
    )
  })
})
