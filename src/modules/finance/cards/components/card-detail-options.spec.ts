import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { buildCardDetailOptions } from "./card-detail-options.ts"

function actionsOf() {
  const calls: string[] = []
  return {
    calls,
    actions: {
      onPay: () => calls.push("pay"),
      onReconcile: () => calls.push("reconcile"),
      onEdit: () => calls.push("edit"),
      onAdjustBalance: () => calls.push("balance"),
      onHistory: () => calls.push("history"),
      onArchive: () => calls.push("archive"),
      onDelete: () => calls.push("delete"),
    },
  }
}

describe("buildCardDetailOptions", () => {
  it("pone pagar tarjeta primero en una tarjeta de crédito", () => {
    const options = buildCardDetailOptions({
      isCredit: true,
      busy: false,
      actions: actionsOf().actions,
    })

    assert.deepEqual(
      options.map((option) => option.id),
      ["pay", "reconcile", "edit", "balance", "history", "archive", "delete"]
    )
    assert.equal(options.at(-1)?.destructive, true)
  })

  it("una tarjeta de débito no ofrece pagar ni conciliar", () => {
    const options = buildCardDetailOptions({
      isCredit: false,
      busy: false,
      actions: actionsOf().actions,
    })

    assert.deepEqual(
      options.map((option) => option.id),
      ["edit", "balance", "history", "archive", "delete"]
    )
  })

  it("marca pagar tarjeta y archivar como acciones rápidas", () => {
    const credit = buildCardDetailOptions({
      isCredit: true,
      busy: false,
      actions: actionsOf().actions,
    })
    const debit = buildCardDetailOptions({
      isCredit: false,
      busy: false,
      actions: actionsOf().actions,
    })

    assert.deepEqual(
      credit.filter((option) => option.quickAction).map((option) => option.id),
      ["pay", "archive"]
    )
    assert.deepEqual(
      debit.filter((option) => option.quickAction).map((option) => option.id),
      ["archive"]
    )
  })
})
