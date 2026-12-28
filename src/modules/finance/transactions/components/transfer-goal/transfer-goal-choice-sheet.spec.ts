import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { createElement } from "react"

import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceSavingsGoal } from "@/src/modules/finance/shared/types/entities.types"
import type * as ChoiceSheetModule from "@/src/modules/finance/transactions/components/transfer-goal/transfer-goal-choice-sheet"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

let dom: Awaited<ReturnType<typeof installTestDom>>
let TransferGoalChoiceSheet: typeof ChoiceSheetModule.TransferGoalChoiceSheet

before(async () => {
  dom = await installTestDom()
  ;({ TransferGoalChoiceSheet } =
    await import("@/src/modules/finance/transactions/components/transfer-goal/transfer-goal-choice-sheet"))
})

beforeEach(async () => {
  await dom.render(null)
})

after(async () => {
  await dom?.cleanup()
})

const display: FinanceMoneyDisplay = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "es-DO",
}

function goal(
  id: string,
  name: string,
  overrides: Partial<FinanceSavingsGoal> = {}
): FinanceSavingsGoal {
  return {
    id,
    name,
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

function findButton(text: string): HTMLButtonElement | undefined {
  return Array.from(
    document.querySelectorAll<HTMLButtonElement>("button")
  ).find((button) => button.textContent?.includes(text))
}

describe("TransferGoalChoiceSheet", () => {
  it("muestra solo las metas sugeridas en el orden recibido y registra la elegida", async () => {
    let selected: string | null = null
    await dom.render(
      createElement(TransferGoalChoiceSheet, {
        open: true,
        onOpenChange: () => {},
        goals: [goal("goal-3", "Fondo de emergencia"), goal("goal-1", "Viaje")],
        display,
        onSelect: (goalId) => {
          selected = goalId
        },
      })
    )

    await dom.waitForScreen(() => {
      const text = document.body.textContent ?? ""
      assert.match(text, /Elegir meta/)
      assert.ok(text.indexOf("Fondo de emergencia") >= 0)
      assert.ok(text.indexOf("Fondo de emergencia") < text.indexOf("Viaje"))
    })

    findButton("Viaje")?.click()
    assert.equal(selected, "goal-1")
  })

  it("pide cancelar sin elegir una meta", async () => {
    let openChanges: boolean[] = []
    await dom.render(
      createElement(TransferGoalChoiceSheet, {
        open: true,
        onOpenChange: (open) => {
          openChanges = [...openChanges, open]
        },
        goals: [goal("goal-1", "Viaje")],
        display,
        onSelect: () => {},
      })
    )

    await dom.waitForScreen(() => {
      assert.ok(findButton("Cancelar"))
    })
    findButton("Cancelar")?.click()
    assert.deepEqual(openChanges, [false])
  })

  it("muestra el vacío cuando no quedan metas de la sugerencia", async () => {
    await dom.render(
      createElement(TransferGoalChoiceSheet, {
        open: true,
        onOpenChange: () => {},
        goals: [],
        display,
        onSelect: () => {},
      })
    )

    await dom.waitForScreen(() => {
      assert.match(document.body.textContent ?? "", /Sin metas abiertas\./)
    })
  })
})
