import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  buildLoanDetailOptions,
  buildLoanInstallmentPaymentAction,
} from "./loan-detail-options.ts"

function actionsOf() {
  const calls: string[] = []
  return {
    calls,
    actions: {
      onPrepay: () => calls.push("prepay"),
      onEdit: () => calls.push("edit"),
      onArchive: () => calls.push("archive"),
      onDelete: () => calls.push("delete"),
    },
  }
}

describe("buildLoanDetailOptions", () => {
  it("pone abonar a capital primero", () => {
    const options = buildLoanDetailOptions({
      busy: false,
      isActive: true,
      actions: actionsOf().actions,
    })

    assert.deepEqual(
      options.map((option) => option.id),
      ["prepay", "edit", "archive", "delete"]
    )
    assert.equal(options[0]?.title, "Abonar a capital")
    assert.equal(options.at(-1)?.destructive, true)
  })

  it("marca abonar a capital y archivar como acciones rápidas", () => {
    const options = buildLoanDetailOptions({
      busy: false,
      isActive: true,
      actions: actionsOf().actions,
    })

    assert.deepEqual(
      options.filter((option) => option.quickAction).map((option) => option.id),
      ["prepay", "archive"]
    )
  })

  it("deshabilita archivar si el préstamo ya está archivado", () => {
    const options = buildLoanDetailOptions({
      busy: false,
      isActive: false,
      actions: actionsOf().actions,
    })

    assert.equal(
      options.find((option) => option.id === "archive")?.disabled,
      true
    )
  })
})

describe("buildLoanInstallmentPaymentAction", () => {
  it("abre la hoja de pago desde la cuota", () => {
    let opened = 0
    const open = buildLoanInstallmentPaymentAction({
      openPayment: () => {
        opened += 1
      },
    })

    open()

    assert.equal(opened, 1)
  })
})
