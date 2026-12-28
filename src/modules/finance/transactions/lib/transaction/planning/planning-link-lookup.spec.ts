import assert from "node:assert/strict"
import { describe, it } from "node:test"

import type {
  FinanceLoan,
  FinanceReceivable,
  FinanceSavingsGoal,
} from "@/src/modules/finance/shared/types/entities.types"
import {
  firstParentWithChild,
  planningChildMatchesLink,
  planningLinkParentName,
  uniquePlanningGoalMatch,
  uniquePlanningLoanMatch,
  uniquePlanningReceivableMatch,
} from "./planning-link-lookup.ts"

describe("resolución del vínculo de planificación", () => {
  it("lee el nombre del padre desde la etiqueta del vínculo", () => {
    assert.equal(
      planningLinkParentName({
        kind: "SAVINGS_CONTRIBUTION",
        targetId: "alloc-1",
        label: "Meta: Viaje",
      }),
      "Viaje"
    )
    assert.equal(
      planningLinkParentName({
        kind: "RECEIVABLE_PAYMENT",
        targetId: "pay-1",
        label: "Cobro: Keury Collado",
      }),
      "Keury Collado"
    )
    assert.equal(
      planningLinkParentName({
        kind: "LOAN_INSTALLMENT",
        targetId: "inst-1",
        label: "Cuota 3: Banco Popular",
      }),
      "Banco Popular"
    )
  })

  it("elige la meta, el cobro o el préstamo solo si el nombre es único", () => {
    const goal = {
      id: "goal-1",
      name: "Viaje",
    } as FinanceSavingsGoal
    const receivable = {
      id: "rec-1",
      debtorName: "Keury Collado",
    } as FinanceReceivable
    const loan = {
      id: "loan-1",
      lenderName: "Banco Popular",
      name: null,
    } as FinanceLoan

    assert.equal(
      uniquePlanningGoalMatch([goal], {
        kind: "SAVINGS_CONTRIBUTION",
        targetId: "alloc-1",
        label: "Meta: Viaje",
      })?.id,
      "goal-1"
    )
    assert.equal(
      uniquePlanningReceivableMatch([receivable], {
        kind: "RECEIVABLE_PAYMENT",
        targetId: "pay-1",
        label: "Cobro: Keury Collado",
      })?.id,
      "rec-1"
    )
    assert.equal(
      uniquePlanningLoanMatch([loan], {
        kind: "LOAN_INSTALLMENT",
        targetId: "inst-1",
        label: "Cuota 3: Banco Popular",
      })?.id,
      "loan-1"
    )
    assert.equal(
      uniquePlanningGoalMatch([goal, { ...goal, id: "goal-2" }], {
        kind: "SAVINGS_CONTRIBUTION",
        targetId: "alloc-1",
        label: "Meta: Viaje",
      }),
      null
    )
  })

  it("reconoce el aporte, el pago o la cuota por id o por el movimiento", () => {
    const link = {
      kind: "RECEIVABLE_PAYMENT" as const,
      targetId: "pay-1",
      label: "Cobro: Keury Collado",
    }
    assert.equal(planningChildMatchesLink({ id: "pay-1" }, link, "tx-1"), true)
    assert.equal(
      planningChildMatchesLink(
        { id: "pay-2", transactionId: "tx-1" },
        link,
        "tx-1"
      ),
      true
    )
    assert.equal(
      planningChildMatchesLink(
        { id: "pay-2", transactionId: "tx-9" },
        link,
        "tx-1"
      ),
      false
    )
  })

  it("encuentra el padre cuyo hijo coincide con el vínculo", () => {
    const parents = [{ id: "rec-1" }, { id: "rec-2" }]
    const children = [[{ id: "pay-9" }], [{ id: "pay-1" }]]
    assert.equal(
      firstParentWithChild(parents, children, (child) => child.id === "pay-1")
        ?.id,
      "rec-2"
    )
    assert.equal(
      firstParentWithChild(parents, children, (child) => child.id === "pay-0"),
      null
    )
  })
})
