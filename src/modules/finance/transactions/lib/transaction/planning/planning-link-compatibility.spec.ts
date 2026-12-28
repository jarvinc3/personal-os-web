import assert from "node:assert/strict"
import { describe, it } from "node:test"

import type {
  FinanceLoanInstallment,
  FinanceReceivable,
  FinanceSavingsGoal,
} from "@/src/modules/finance/shared/types/entities.types"
import {
  isPlanningSelectionCompatible,
  planningCompatibility,
  planningLinkRequest,
  planningSelectionFromTarget,
  toPlanningLinkBody,
  type PlanningCompatibilityInput,
  type PlanningInstallmentCandidate,
} from "./planning-link-compatibility.ts"

function installment(
  partial: Partial<FinanceLoanInstallment> &
    Pick<FinanceLoanInstallment, "id" | "loanId" | "installmentNo">
): FinanceLoanInstallment {
  return {
    dueDate: "2026-12-30",
    amount: "250.00",
    principal: "200.00",
    interest: "50.00",
    insurance: "0",
    fees: "0",
    lateFee: "0",
    paidAmount: "0",
    status: "PENDING",
    paidAt: null,
    transactionId: null,
    ...partial,
  }
}

function goal(
  partial: Partial<FinanceSavingsGoal> & Pick<FinanceSavingsGoal, "id" | "name">
): FinanceSavingsGoal {
  return {
    description: null,
    targetAmount: "1000.00",
    currentAmount: "250.00",
    currency: "DOP",
    targetDate: null,
    accountId: null,
    mode: "EARMARK",
    spendReducesProgress: false,
    isCompleted: false,
    completedAt: null,
    ...partial,
  }
}

function receivable(
  partial: Partial<FinanceReceivable> &
    Pick<FinanceReceivable, "id" | "debtorName">
): FinanceReceivable {
  return {
    description: null,
    amount: "1000.00",
    paidAmount: "400.00",
    creditBalance: "0",
    writtenOffAmount: "0",
    writtenOffAt: null,
    currency: "DOP",
    dueDate: null,
    status: "PARTIAL",
    ...partial,
  }
}

function candidate(
  loanId: string,
  lenderName: string,
  row: FinanceLoanInstallment,
  currency = "DOP"
): PlanningInstallmentCandidate {
  return { loanId, lenderName, currency, installment: row }
}

function baseInput(
  partial: Partial<PlanningCompatibilityInput> = {}
): PlanningCompatibilityInput {
  return {
    type: "DEBIT",
    accountId: "account-1",
    cardId: null,
    currency: "DOP",
    amount: "250.00",
    status: "CONFIRMED",
    installments: [],
    goals: [],
    receivables: [],
    ...partial,
  }
}

describe("planningCompatibility en gasto", () => {
  it("ofrece cuotas sin pagar y metas de la misma cuenta o sin cuenta", () => {
    const result = planningCompatibility(
      baseInput({
        accountId: "account-1",
        installments: [
          candidate(
            "loan-1",
            "Banco X",
            installment({
              id: "inst-3",
              loanId: "loan-1",
              installmentNo: 3,
              status: "PARTIAL",
              paidAmount: "100.00",
            })
          ),
          candidate(
            "loan-1",
            "Banco X",
            installment({
              id: "inst-paid",
              loanId: "loan-1",
              installmentNo: 2,
              status: "PAID",
              paidAt: "2026-12-01T00:00:00.000Z",
              transactionId: "tx-1",
            })
          ),
          candidate(
            "loan-1",
            "Banco X",
            installment({
              id: "inst-linked",
              loanId: "loan-1",
              installmentNo: 4,
              transactionId: "tx-2",
            })
          ),
        ],
        goals: [
          goal({ id: "goal-1", name: "Viaje" }),
          goal({ id: "goal-1b", name: "Casa", accountId: "account-1" }),
          goal({ id: "goal-other", name: "Otra", accountId: "account-2" }),
          goal({ id: "goal-done", name: "Lista", isCompleted: true }),
        ],
      })
    )

    assert.equal(result.isEligible, true)
    assert.equal(result.reason, null)
    assert.deepEqual(
      result.targets.map((target) => target.label),
      ["Cuota 3: Banco X", "Meta: Viaje", "Meta: Casa"]
    )
  })

  it("no ofrece metas dedicadas ni completadas para apartar", () => {
    const result = planningCompatibility(
      baseInput({
        goals: [
          goal({ id: "goal-dedicated", name: "Alcanza", mode: "DEDICATED" }),
          goal({ id: "goal-open", name: "Viaje" }),
        ],
      })
    )

    assert.deepEqual(
      result.targets.map((target) => target.label),
      ["Meta: Viaje"]
    )
  })

  it("en gasto solo ofrece cuotas de la misma moneda y que cubran el monto", () => {
    const installments = [
      candidate(
        "loan-ok",
        "Banco X",
        installment({
          id: "inst-ok",
          loanId: "loan-ok",
          installmentNo: 1,
        })
      ),
      candidate(
        "loan-usd",
        "Banco USD",
        installment({
          id: "inst-usd",
          loanId: "loan-usd",
          installmentNo: 1,
        }),
        "USD"
      ),
      candidate(
        "loan-small",
        "Banco Pequeño",
        installment({
          id: "inst-small",
          loanId: "loan-small",
          installmentNo: 1,
          amount: "200.00",
          principal: "180.00",
          interest: "20.00",
        })
      ),
    ]

    const normal = planningCompatibility(
      baseInput({ currency: "DOP", amount: "250.00", installments })
    )
    const withTolerance = planningCompatibility(
      baseInput({ currency: "DOP", amount: "250.005", installments })
    )
    const above = planningCompatibility(
      baseInput({ currency: "DOP", amount: "250.006", installments })
    )

    assert.equal(normal.isEligible, true)
    assert.equal(normal.reason, null)
    assert.deepEqual(
      normal.targets.map((target) => target.label),
      ["Cuota 1: Banco X"]
    )
    assert.deepEqual(
      withTolerance.targets.map((target) => target.label),
      ["Cuota 1: Banco X"]
    )
    assert.deepEqual(above.targets, [])
    assert.equal(above.reason, "No hay cuotas ni metas compatibles.")
  })

  it("no ofrece destinos con tarjeta ni con estado pendiente", () => {
    const card = planningCompatibility(
      baseInput({ accountId: null, cardId: "card-1" })
    )
    assert.equal(card.isEligible, false)
    assert.deepEqual(card.targets, [])
    assert.match(card.reason ?? "", /tarjeta/)

    const pending = planningCompatibility(baseInput({ status: "PENDING" }))
    assert.equal(pending.isEligible, false)
    assert.deepEqual(pending.targets, [])
    assert.match(pending.reason ?? "", /confirmado/)
  })

  it("explica cuándo no hay destinos compatibles", () => {
    const result = planningCompatibility(baseInput())
    assert.equal(result.isEligible, true)
    assert.deepEqual(result.targets, [])
    assert.equal(result.reason, "No hay cuotas ni metas compatibles.")
  })
})

describe("planningCompatibility en ingreso", () => {
  it("ofrece solo cobros con saldo, misma moneda y monto suficiente", () => {
    const result = planningCompatibility(
      baseInput({
        type: "CREDIT",
        currency: "DOP",
        amount: "600.00",
        installments: [
          candidate(
            "loan-1",
            "Banco X",
            installment({ id: "i", loanId: "loan-1", installmentNo: 1 })
          ),
        ],
        goals: [goal({ id: "goal-1", name: "Viaje" })],
        receivables: [
          receivable({ id: "rec-ok", debtorName: "Juan" }),
          receivable({ id: "rec-usd", debtorName: "Ana", currency: "USD" }),
          receivable({
            id: "rec-small",
            debtorName: "Luis",
            amount: "500.00",
            paidAmount: "0",
          }),
          receivable({
            id: "rec-paid",
            debtorName: "Pedro",
            paidAmount: "1000.00",
            status: "PAID",
          }),
          receivable({
            id: "rec-cancelled",
            debtorName: "Marta",
            status: "CANCELLED",
          }),
        ],
      })
    )

    assert.equal(result.isEligible, true)
    assert.equal(result.reason, null)
    assert.deepEqual(
      result.targets.map((target) => target.label),
      ["Cobro: Juan"]
    )
    assert.equal(result.targets[0]?.kind, "RECEIVABLE_PAYMENT")
  })

  it("acepta el monto exacto y la tolerancia de 0.005 sobre el saldo", () => {
    const receivableRow = receivable({
      id: "rec-1",
      debtorName: "Juan",
      amount: "100.00",
      paidAmount: "20.00",
    })
    const exact = planningCompatibility(
      baseInput({
        type: "CREDIT",
        amount: "80.00",
        receivables: [receivableRow],
      })
    )
    const withTolerance = planningCompatibility(
      baseInput({
        type: "CREDIT",
        amount: "80.005",
        receivables: [receivableRow],
      })
    )
    const above = planningCompatibility(
      baseInput({
        type: "CREDIT",
        amount: "80.006",
        receivables: [receivableRow],
      })
    )

    assert.equal(exact.targets.length, 1)
    assert.equal(withTolerance.targets.length, 1)
    assert.equal(above.targets.length, 0)
  })

  it("no ofrece cuotas ni metas en ingreso y avisa si no hay cobros", () => {
    const result = planningCompatibility(
      baseInput({
        type: "CREDIT",
        amount: "100.00",
        installments: [
          candidate(
            "loan-1",
            "Banco X",
            installment({ id: "i", loanId: "loan-1", installmentNo: 1 })
          ),
        ],
        goals: [goal({ id: "goal-1", name: "Viaje" })],
      })
    )
    assert.equal(result.isEligible, true)
    assert.deepEqual(result.targets, [])
    assert.equal(result.reason, "No hay cobros compatibles.")
  })

  it("no valida cobros cuando el destino no es una cuenta", () => {
    const result = planningCompatibility(
      baseInput({
        type: "CREDIT",
        accountId: null,
        cardId: "card-1",
        receivables: [receivable({ id: "rec-1", debtorName: "Juan" })],
      })
    )
    assert.equal(result.isEligible, false)
    assert.deepEqual(result.targets, [])
  })
})

describe("selección de planificación", () => {
  const result = planningCompatibility(
    baseInput({
      installments: [
        candidate(
          "loan-1",
          "Banco X",
          installment({ id: "inst-3", loanId: "loan-1", installmentNo: 3 })
        ),
      ],
      goals: [goal({ id: "goal-1", name: "Viaje" })],
    })
  )

  it("reconoce una selección compatible y la rechaza si cambia el destino", () => {
    const installmentTarget = result.targets[0]
    assert.ok(installmentTarget)
    const selection = planningSelectionFromTarget(installmentTarget)
    assert.equal(isPlanningSelectionCompatible(selection, result.targets), true)
    assert.equal(
      isPlanningSelectionCompatible(selection, result.targets.slice(1)),
      false
    )
  })

  it("arma el body exacto que espera el endpoint de vínculo", () => {
    const installmentTarget = result.targets.find(
      (target) => target.kind === "LOAN_INSTALLMENT"
    )
    const goalTarget = result.targets.find(
      (target) => target.kind === "SAVINGS_CONTRIBUTION"
    )
    assert.ok(installmentTarget)
    assert.ok(goalTarget)

    assert.deepEqual(
      toPlanningLinkBody(planningSelectionFromTarget(installmentTarget)),
      { kind: "LOAN_INSTALLMENT", loanId: "loan-1", installmentId: "inst-3" }
    )
    assert.deepEqual(
      toPlanningLinkBody(planningSelectionFromTarget(goalTarget)),
      { kind: "SAVINGS_CONTRIBUTION", goalId: "goal-1" }
    )
    assert.deepEqual(
      toPlanningLinkBody({
        kind: "RECEIVABLE_PAYMENT",
        receivableId: "rec-1",
      }),
      { kind: "RECEIVABLE_PAYMENT", receivableId: "rec-1" }
    )
  })

  it("vincula con el id recién creado y no lo hace en edición ni sin selección", () => {
    const selection = {
      kind: "RECEIVABLE_PAYMENT" as const,
      receivableId: "rec-1",
    }
    assert.deepEqual(
      planningLinkRequest({
        isEdit: false,
        transactionId: "tx-new",
        selection,
      }),
      { transactionId: "tx-new", body: selection }
    )
    assert.equal(
      planningLinkRequest({
        isEdit: true,
        transactionId: "tx-edit",
        selection,
      }),
      null
    )
    assert.equal(
      planningLinkRequest({
        isEdit: false,
        transactionId: "tx-new",
        selection: null,
      }),
      null
    )
  })
})
