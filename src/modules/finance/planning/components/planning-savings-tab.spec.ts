import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { act, createElement } from "react"

import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { TestNextRouter } from "@/src/shared/lib/fixtures/test-next-router"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceSavingsGoal } from "@/src/modules/finance/shared/types/entities.types"

type TabModule =
  typeof import("@/src/modules/finance/planning/components/planning-savings-tab")
type OptionsModule = typeof import("@/src/modules/finance/savings-goals")

let dom: Awaited<ReturnType<typeof installTestDom>>
let tab: TabModule
let buildOptions: OptionsModule["buildSavingsGoalDetailOptions"]

const DISPLAY: FinanceMoneyDisplay = {
  currency: "DOP",
  showCents: false,
  compactNumbers: false,
  locale: "es-DO",
}

const GOAL: FinanceSavingsGoal = {
  id: "goal-1",
  name: "Viaje",
  description: null,
  targetAmount: "100000",
  currentAmount: "25000",
  currency: "DOP",
  targetDate: "2026-12-31",
  accountId: null,
  mode: "EARMARK",
  spendReducesProgress: false,
  isCompleted: false,
  completedAt: null,
}

function goalOptions() {
  return buildOptions({
    busy: false,
    mode: "EARMARK",
    actions: {
      onAddContribution: () => {},
      onWithdraw: () => {},
      onEdit: () => {},
      onDelete: () => {},
    },
  })
}

before(async () => {
  dom = await installTestDom()
  tab =
    await import("@/src/modules/finance/planning/components/planning-savings-tab")
  ;({ buildSavingsGoalDetailOptions: buildOptions } =
    await import("@/src/modules/finance/savings-goals"))
})

beforeEach(async () => {
  await dom.render(null)
})

after(async () => {
  await dom?.cleanup()
})

describe("PlanningSavingsTab", () => {
  it("desliza la meta con sus acciones rápidas y abre el menú con toda su lista", async () => {
    await dom.render(
      createElement(
        TestNextRouter,
        { initialPath: "/finance/planning" },
        createElement(tab.PlanningSavingsTab, {
          goals: [GOAL],
          pending: false,
          display: DISPLAY,
          onCreate: () => {},
          goalOptions,
        })
      )
    )

    const strip = dom.container.querySelector<HTMLElement>(
      "[data-swipe-actions]"
    )
    assert.ok(strip, "falta la tira de acciones rápidas de la meta")
    assert.deepEqual(
      Array.from(strip.querySelectorAll("button")).map((button) =>
        (button.textContent ?? "").trim()
      ),
      ["Agregar aporte", "Retirar dinero"]
    )

    const trigger = dom.container.querySelector<HTMLElement>(
      "[data-slot='context-menu-trigger']"
    )
    assert.ok(trigger, "falta el menú contextual de la meta")
    await act(async () => {
      trigger.dispatchEvent(
        new window.MouseEvent("contextmenu", {
          bubbles: true,
          cancelable: true,
          clientX: 12,
          clientY: 12,
        })
      )
    })
    await dom.waitForScreen(() => {
      const labels = Array.from(
        dom.container.ownerDocument.querySelectorAll<HTMLElement>(
          "[data-slot='context-menu-item']"
        )
      ).map((item) => (item.textContent ?? "").trim())
      assert.deepEqual(
        labels,
        goalOptions().map((option) => option.title)
      )
    })
  })
})
