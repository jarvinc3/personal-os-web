import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceSavingsGoalContribution,
  FinanceSavingsGoalMode,
} from "@/src/modules/finance/shared/types/entities.types"
import { SavingsGoalContributions } from "./savings-goal-contributions"

const MONEY: FinanceMoneyDisplay = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "es-DO",
}

function allocation(
  kind: FinanceSavingsGoalContribution["kind"]
): FinanceSavingsGoalContribution {
  return {
    id: `allocation-${kind}`,
    goalId: "goal-1",
    amount: "250.00",
    contributedAt: "2026-12-28T12:00:00.000Z",
    kind,
    accountId: "acc-1",
    destinationAccountId: null,
    transactionId: null,
    notes: null,
    createdAt: "2026-12-28T12:00:00.000Z",
  }
}

function renderContributions(
  mode: FinanceSavingsGoalMode,
  items: readonly FinanceSavingsGoalContribution[]
): string {
  return renderToStaticMarkup(
    createElement(SavingsGoalContributions, {
      mode,
      money: MONEY,
      locale: "es-DO",
      accounts: [],
      contributions: {
        items,
        isPending: false,
        isError: false,
        error: null,
        isFetching: false,
        hasNextPage: false,
        isFetchingNextPage: false,
        onRetry: () => {},
        onLoadMore: () => {},
      },
      onAddContribution: () => {},
      onWithdraw: () => {},
      onOpenContributionMenu: () => {},
      menuPending: false,
    })
  )
}

describe("SavingsGoalContributions", () => {
  it("shows a return in a dedicated goal history as Rendimiento", () => {
    const html = renderContributions("DEDICATED", [allocation("RETURN")])

    assert.match(html, /Rendimiento/)
    assert.doesNotMatch(html, /Agregar aporte/)
    assert.doesNotMatch(html, /Opciones del aporte/)
  })

  it("shows a loss in a dedicated goal history as Pérdida", () => {
    const html = renderContributions("DEDICATED", [allocation("LOSS")])

    assert.match(html, /Pérdida/)
    assert.doesNotMatch(html, /Agregar aporte/)
  })

  it("explains the empty dedicated history", () => {
    const html = renderContributions("DEDICATED", [])

    assert.match(html, /Sin rendimientos ni pérdidas/)
  })

  it("keeps contribution rows and their menu in an earmark goal", () => {
    const html = renderContributions("EARMARK", [allocation("CONTRIBUTION")])

    assert.match(html, /Aporte/)
    assert.match(html, /Agregar aporte/)
    assert.match(html, /Opciones del aporte/)
  })
})
