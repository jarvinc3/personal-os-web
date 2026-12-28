import assert from "node:assert/strict"
import { describe, it } from "node:test"

import type { FinanceSavingsGoal } from "@/src/modules/finance/shared/types/entities.types"
import {
  suggestedGoalsInOrder,
  transferGoalContributionBody,
  transferGoalSuggestion,
  transferGoalSinglePrompt,
} from "@/src/modules/finance/transactions/lib/transfer/transfer-goal-suggestion"

function goal(
  id: string,
  overrides: Partial<FinanceSavingsGoal> = {}
): FinanceSavingsGoal {
  return {
    id,
    name: `Meta ${id}`,
    description: null,
    targetAmount: "1000.00",
    currentAmount: "100.00",
    currency: "DOP",
    targetDate: null,
    accountId: "acc-1",
    mode: "EARMARK",
    spendReducesProgress: false,
    isCompleted: false,
    completedAt: null,
    ...overrides,
  }
}

describe("transferGoalSuggestion", () => {
  it("no sugiere nada cuando la respuesta no trae metas", () => {
    assert.deepEqual(transferGoalSuggestion({}), { kind: "none" })
    assert.deepEqual(transferGoalSuggestion({ suggestGoalIds: [] }), {
      kind: "none",
    })
  })

  it("elige la meta única de suggestGoalId", () => {
    assert.deepEqual(transferGoalSuggestion({ suggestGoalId: "goal-1" }), {
      kind: "single",
      goalId: "goal-1",
    })
  })

  it("trata una lista de una sola meta como sugerencia única", () => {
    assert.deepEqual(transferGoalSuggestion({ suggestGoalIds: ["goal-1"] }), {
      kind: "single",
      goalId: "goal-1",
    })
  })

  it("conserva todas las metas y su orden cuando hay varias", () => {
    const suggestion = transferGoalSuggestion({
      suggestGoalId: "goal-1",
      suggestGoalIds: ["goal-3", "goal-1", "goal-2"],
    })

    assert.deepEqual(suggestion, {
      kind: "multiple",
      goalIds: ["goal-3", "goal-1", "goal-2"],
    })
  })
})

describe("transferGoalSinglePrompt", () => {
  it("nombra la meta entre comillas tipográficas", () => {
    assert.equal(
      transferGoalSinglePrompt("Viaje a Japón"),
      "¿Contar este movimiento como aporte a “Viaje a Japón”?"
    )
  })

  it("usa el texto general cuando la meta no tiene nombre disponible", () => {
    assert.equal(
      transferGoalSinglePrompt(null),
      "¿Contar este movimiento como aporte a la meta?"
    )
    assert.equal(
      transferGoalSinglePrompt("   "),
      "¿Contar este movimiento como aporte a la meta?"
    )
  })
})

describe("suggestedGoalsInOrder", () => {
  it("devuelve solo las metas sugeridas en el orden recibido", () => {
    const goals = [
      goal("goal-1", { name: "Uno" }),
      goal("goal-2", { name: "Dos" }),
      goal("goal-3", { name: "Tres" }),
    ]

    const ordered = suggestedGoalsInOrder(goals, [
      "goal-3",
      "goal-1",
      "missing",
    ])

    assert.deepEqual(
      ordered.map((item) => item.id),
      ["goal-3", "goal-1"]
    )
  })

  it("ignora metas del catálogo que no fueron sugeridas", () => {
    const goals = [goal("goal-1"), goal("goal-2")]

    assert.deepEqual(
      suggestedGoalsInOrder(goals, ["goal-1"]).map((item) => item.id),
      ["goal-1"]
    )
  })
})

describe("transferGoalContributionBody", () => {
  it("arma un aporte con la fecha local del movimiento y fromTransferGroupId", () => {
    const result = transferGoalContributionBody({
      transferGroupId: "tg-1",
      payment: { amount: "125.50", transactionDate: "2026-12-28T23:30" },
    })

    assert.deepEqual(result, {
      ok: true,
      body: {
        amount: 125.5,
        kind: "CONTRIBUTION",
        date: "2026-12-28",
        fromTransferGroupId: "tg-1",
      },
    })
  })

  it("rechaza montos inválidos o en cero", () => {
    assert.deepEqual(
      transferGoalContributionBody({
        transferGroupId: "tg-1",
        payment: { amount: "abc", transactionDate: "2026-12-28T10:30" },
      }),
      { ok: false, error: "Aporte inválido" }
    )
    assert.deepEqual(
      transferGoalContributionBody({
        transferGroupId: "tg-1",
        payment: { amount: "0", transactionDate: "2026-12-28T10:30" },
      }),
      { ok: false, error: "El monto debe ser mayor que 0" }
    )
  })
})
