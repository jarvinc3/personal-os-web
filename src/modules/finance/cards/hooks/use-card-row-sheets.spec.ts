import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { createElement } from "react"

import type { FinanceCard } from "@/src/modules/finance/shared/types/entities.types"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { TestNextRouter } from "@/src/shared/lib/fixtures/test-next-router"

type HookModule =
  typeof import("@/src/modules/finance/cards/hooks/use-card-row-sheets")

const CARD: FinanceCard = {
  id: "card-1",
  institutionId: "inst-1",
  institutionName: "Banco",
  accountId: null,
  accountName: null,
  name: "Visa Premia",
  type: "CREDIT",
  network: "VISA",
  lastFour: "1234",
  statementClosingDay: null,
  paymentDueDay: null,
  nextStatementDate: null,
  nextPaymentDueDate: null,
  color: null,
  isActive: true,
  balances: [
    {
      id: "b-1",
      currency: "USD",
      balance: "251.09",
      creditLimit: null,
      availableCredit: null,
    },
    {
      id: "b-2",
      currency: "DOP",
      balance: "5100.00",
      creditLimit: null,
      availableCredit: null,
    },
  ],
}

let dom: Awaited<ReturnType<typeof installTestDom>>
let useCardRowSheets: HookModule["useCardRowSheets"]

before(async () => {
  dom = await installTestDom()
  const hookModule =
    await import("@/src/modules/finance/cards/hooks/use-card-row-sheets")
  useCardRowSheets = hookModule.useCardRowSheets
})

after(async () => {
  await dom?.cleanup()
})

beforeEach(async () => {
  await dom.render(null)
})

function Probe() {
  const sheets = useCardRowSheets({ cards: [CARD], cardsPending: false })
  return createElement(
    "output",
    null,
    JSON.stringify({
      open: sheets.cardReconciliation.open,
      currency: sheets.reconciliationCurrency,
      cardId: sheets.reconcilingCard?.id ?? null,
    })
  )
}

function snapshot(): {
  open: boolean
  currency: string | null
  cardId: string | null
} {
  const output = dom.container.querySelector("output")
  assert.ok(output?.textContent, "falta el estado de la hoja")
  return JSON.parse(output.textContent) as {
    open: boolean
    currency: string | null
    cardId: string | null
  }
}

describe("useCardRowSheets", () => {
  it("reads the pending currency for the reconciling card", async () => {
    await dom.render(
      createElement(
        TestNextRouter,
        {
          initialPath:
            "/finance/institutions/inst-1?sheet=card-reconciliation-sheet&sheetId=card-1&currency=DOP",
        },
        createElement(Probe)
      )
    )

    assert.deepEqual(snapshot(), {
      open: true,
      currency: "DOP",
      cardId: "card-1",
    })
  })
})
