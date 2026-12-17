import assert from "node:assert/strict"
import { describe, it } from "node:test"

import type { FinanceReceivable } from "@/src/modules/finance/shared/types/entities.types"
import {
  buildReceivableDetailOptions,
  buildReceivableDetailScreenActions,
} from "./receivable-detail-options.ts"

function receivable(
  overrides: Partial<FinanceReceivable> = {}
): FinanceReceivable {
  return {
    id: "receivable-1",
    debtorName: "Ana Pérez",
    description: "Préstamo",
    amount: "100",
    paidAmount: "0",
    currency: "DOP",
    creditBalance: "0",
    writtenOffAmount: "0",
    writtenOffAt: null,
    dueDate: null,
    status: "PARTIAL",
    ...overrides,
  }
}

function actionsOf() {
  const calls: string[] = []
  return {
    calls,
    actions: {
      onEdit: () => calls.push("edit"),
      onCancel: () => calls.push("cancel"),
      onWriteOff: () => calls.push("write-off"),
      onDelete: () => calls.push("delete"),
    },
  }
}

describe("buildReceivableDetailOptions", () => {
  it("conserva el orden de editar, cancelar, castigar y eliminar", () => {
    const options = buildReceivableDetailOptions({
      receivable: receivable(),
      actions: actionsOf().actions,
      cancelPending: false,
      writeOffPending: false,
      deletePending: false,
    })

    assert.deepEqual(
      options.map((option) => option.id),
      ["edit", "cancel", "write-off", "delete"]
    )
    assert.equal(options[1]?.quickAction, true)
    assert.equal(options[0]?.quickAction, true)
    assert.equal(options.at(-1)?.destructive, true)
  })

  it("deshabilita las acciones que el estado del cobro no permite", () => {
    const cancelled = buildReceivableDetailOptions({
      receivable: receivable({ status: "CANCELLED" }),
      actions: actionsOf().actions,
      cancelPending: false,
      writeOffPending: false,
      deletePending: false,
    })
    const writtenOff = buildReceivableDetailOptions({
      receivable: receivable({ status: "WRITTEN_OFF" }),
      actions: actionsOf().actions,
      cancelPending: false,
      writeOffPending: false,
      deletePending: false,
    })

    assert.equal(
      cancelled.find((option) => option.id === "cancel")?.disabled,
      true
    )
    assert.equal(
      writtenOff.find((option) => option.id === "write-off")?.disabled,
      true
    )
  })
})

describe("buildReceivableDetailScreenActions", () => {
  it("abre la hoja de edición sin tocar las demás acciones", () => {
    const calls: string[] = []
    const actions = buildReceivableDetailScreenActions({
      openForm: () => calls.push("edit"),
      onCancel: () => calls.push("cancel"),
      onWriteOff: () => calls.push("write-off"),
      requestDelete: () => calls.push("delete"),
    })

    actions.onEdit()
    actions.onCancel()
    actions.onWriteOff()
    actions.onDelete()

    assert.deepEqual(calls, ["edit", "cancel", "write-off", "delete"])
  })
})
