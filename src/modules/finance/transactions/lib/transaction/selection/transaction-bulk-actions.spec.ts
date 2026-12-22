import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { CheckIcon, ClockIcon, RotateCcwIcon, Trash2Icon } from "lucide-react"

import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import { transactionSelectionActions } from "@/src/modules/finance/transactions/components/transactions-list/transactions-selection-bar"

import {
  acceptsBulkAction,
  bulkActionAvailability,
  bulkActionDoneLabel,
  bulkActionFailureLabel,
  bulkActionNeedsConfirmation,
  bulkFailureNames,
  transactionBulkLabel,
} from "./transaction-bulk-actions.ts"

function transaction(
  overrides: Partial<FinanceTransaction> & Pick<FinanceTransaction, "id">
): FinanceTransaction {
  return {
    type: "DEBIT",
    status: "CONFIRMED",
    editable: "METADATA",
    amount: "10",
    currency: "DOP",
    ledgerAmount: "10",
    ledgerCurrency: "DOP",
    amountBaseCurrency: "10",
    exchangeRate: null,
    accountId: "acc-1",
    accountName: "Cuenta",
    cardId: null,
    cardName: null,
    categoryId: null,
    merchant: null,
    notes: null,
    source: "MANUAL",
    transactionDate: "2026-10-20T12:00:00.000Z",
    description: null,
    transferGroupId: null,
    transferToAccountId: null,
    transferToAccountName: null,
    transferToCardId: null,
    transferToCardName: null,
    ...overrides,
  }
}

const pending = transaction({
  id: "tx-pending",
  status: "PENDING",
  editable: "FULL",
})
const confirmed = transaction({ id: "tx-confirmed" })
const reversed = transaction({ id: "tx-reversed", status: "REVERSED" })
const confirmedTransfer = transaction({
  id: "tx-transfer",
  type: "TRANSFER",
})

describe("acceptsBulkAction", () => {
  it("confirms only a pending movement", () => {
    assert.equal(acceptsBulkAction(pending, "confirm"), true)
    assert.equal(acceptsBulkAction(confirmed, "confirm"), false)
  })

  it("marks as pending only a confirmed movement that is unlocked", () => {
    assert.equal(acceptsBulkAction(confirmed, "unconfirm"), true)
    assert.equal(acceptsBulkAction(pending, "unconfirm"), false)
    assert.equal(
      acceptsBulkAction(
        transaction({ id: "tx-locked", editable: "NONE" }),
        "unconfirm"
      ),
      false
    )
  })

  it("reverses only a confirmed movement", () => {
    assert.equal(acceptsBulkAction(confirmed, "reverse"), true)
    assert.equal(acceptsBulkAction(reversed, "reverse"), false)
    assert.equal(acceptsBulkAction(pending, "reverse"), false)
  })

  it("deletes any movement, including a reversed one", () => {
    assert.equal(acceptsBulkAction(reversed, "delete"), true)
    assert.equal(acceptsBulkAction(pending, "delete"), true)
  })

  it("reads the transfer through the same rule as the detail", () => {
    assert.equal(acceptsBulkAction(confirmedTransfer, "reverse"), true)
    assert.equal(
      acceptsBulkAction(
        transaction({
          id: "tx-pending-transfer",
          type: "TRANSFER",
          status: "PENDING",
        }),
        "reverse"
      ),
      false
    )
  })
})

describe("bulkActionAvailability", () => {
  it("leaves every action off when nothing is selected", () => {
    assert.deepEqual(bulkActionAvailability([]), {
      confirm: false,
      unconfirm: false,
      reverse: false,
      delete: false,
    })
  })

  it("enables only what the whole selection accepts", () => {
    assert.deepEqual(bulkActionAvailability([confirmed]), {
      confirm: false,
      unconfirm: true,
      reverse: true,
      delete: true,
    })
  })

  it("turns reverse off as soon as one movement is already reversed", () => {
    const availability = bulkActionAvailability([confirmed, reversed])
    assert.equal(availability.reverse, false)
    assert.equal(availability.delete, true)
  })

  it("never enables confirm and unconfirm together", () => {
    const pendingAndConfirmed = bulkActionAvailability([pending, confirmed])
    assert.equal(pendingAndConfirmed.confirm, false)
    assert.equal(pendingAndConfirmed.unconfirm, false)
    assert.equal(pendingAndConfirmed.delete, true)
  })
})

describe("bulkActionNeedsConfirmation", () => {
  it("asks before a reversal and before a deletion", () => {
    assert.equal(bulkActionNeedsConfirmation("reverse"), true)
    assert.equal(bulkActionNeedsConfirmation("delete"), true)
    assert.equal(bulkActionNeedsConfirmation("confirm"), false)
    assert.equal(bulkActionNeedsConfirmation("unconfirm"), false)
  })
})

describe("bulkActionDoneLabel", () => {
  it("counts one in singular and several in plural", () => {
    assert.equal(bulkActionDoneLabel("confirm", 1), "Movimiento confirmado")
    assert.equal(bulkActionDoneLabel("confirm", 3), "3 movimientos confirmados")
    assert.equal(bulkActionDoneLabel("delete", 1), "Movimiento eliminado")
  })
})

describe("bulkActionFailureLabel", () => {
  it("names the verb that failed", () => {
    assert.equal(
      bulkActionFailureLabel("confirm", 1),
      "No se pudo confirmar 1 movimiento"
    )
    assert.equal(
      bulkActionFailureLabel("unconfirm", 2),
      "No se pudieron marcar como pendiente 2 movimientos"
    )
    assert.equal(
      bulkActionFailureLabel("reverse", 4),
      "No se pudieron reversar 4 movimientos"
    )
  })
})

describe("transactionBulkLabel", () => {
  it("prefers the merchant, then the description, then the account", () => {
    assert.equal(
      transactionBulkLabel(transaction({ id: "a", merchant: "Farmacia" })),
      "Farmacia"
    )
    assert.equal(
      transactionBulkLabel(transaction({ id: "b", description: "Cena" })),
      "Cena"
    )
    assert.equal(transactionBulkLabel(transaction({ id: "c" })), "Cuenta")
  })

  it("falls back to the type when the name is blank", () => {
    assert.equal(
      transactionBulkLabel(transaction({ id: "d", accountName: "   " })),
      "Gasto"
    )
  })
})

describe("bulkFailureNames", () => {
  it("joins the names and counts the rest", () => {
    assert.equal(bulkFailureNames(["Uno", "Dos"]), "Uno, Dos")
    assert.equal(
      bulkFailureNames(["Uno", "Dos", "Tres", "Cuatro", "Cinco"]),
      "Uno, Dos, Tres y 2 más"
    )
  })
})

describe("transactionSelectionActions", () => {
  it("mapea las cuatro acciones en lote con Pendiente y sus iconos", () => {
    const actions = transactionSelectionActions({
      availability: {
        confirm: true,
        unconfirm: true,
        reverse: true,
        delete: true,
      },
      running: false,
      onRequest: () => {},
    })

    assert.deepEqual(
      actions.map((action) => action.label),
      ["Confirmar", "Pendiente", "Reversar", "Eliminar"]
    )
    assert.deepEqual(
      actions.map((action) => action.icon),
      [CheckIcon, ClockIcon, RotateCcwIcon, Trash2Icon]
    )
    assert.equal(
      actions.some((action) => action.disabled),
      false
    )
    assert.deepEqual(
      actions.map((action) => action.tone),
      ["success", "warning", "info", "danger"]
    )
    assert.equal(
      actions.every((action) => action.variant === "outline"),
      true
    )
  })

  it("deshabilita lo que la selección no acepta y todo mientras corre una tanda", () => {
    const availability = {
      confirm: false,
      unconfirm: true,
      reverse: false,
      delete: true,
    }
    const staticActions = transactionSelectionActions({
      availability,
      running: false,
      onRequest: () => {},
    })
    assert.deepEqual(
      staticActions.map((action) => action.disabled),
      [true, false, true, false]
    )

    const runningActions = transactionSelectionActions({
      availability,
      running: true,
      onRequest: () => {},
    })
    assert.equal(
      runningActions.every((action) => action.disabled),
      true
    )
  })

  it("pide la acción elegida al pulsarla", () => {
    const requested: string[] = []
    const actions = transactionSelectionActions({
      availability: {
        confirm: true,
        unconfirm: true,
        reverse: true,
        delete: true,
      },
      running: false,
      onRequest: (action) => requested.push(action),
    })

    for (const action of actions) {
      action.onSelect()
    }

    assert.deepEqual(requested, ["confirm", "unconfirm", "reverse", "delete"])
  })
})
