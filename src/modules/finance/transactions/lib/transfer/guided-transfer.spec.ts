import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  initialGuidedTransferStep,
  nextGuidedTransferStep,
  shouldFocusTransferAmount,
  shouldReplacePickerAfterTarget,
  transferDestinationPickerHeader,
} from "./guided-transfer.ts"

describe("flujo guiado de nueva transferencia", () => {
  it("avanza origen -> destino -> monto", () => {
    const initial = initialGuidedTransferStep(false)
    assert.equal(initial, "from")
    const destination = nextGuidedTransferStep(initial, "fromSelected", false)
    assert.equal(destination, "to")
    const amount = nextGuidedTransferStep(destination, "toSelected", false)
    assert.equal(amount, "amount")
  })

  it("en edición no hay secuencia automática", () => {
    assert.equal(initialGuidedTransferStep(true), "done")
    assert.equal(nextGuidedTransferStep("from", "fromSelected", true), "done")
    assert.equal(nextGuidedTransferStep("to", "toSelected", true), "done")
  })

  it("al elegir origen el picker se reemplaza por destino sin cerrarse", () => {
    assert.equal(
      shouldReplacePickerAfterTarget({
        isEdit: false,
        step: "from",
        selected: "from",
      }),
      true
    )
    assert.equal(
      shouldReplacePickerAfterTarget({
        isEdit: false,
        step: "to",
        selected: "to",
      }),
      false
    )
    assert.equal(
      shouldReplacePickerAfterTarget({
        isEdit: true,
        step: "from",
        selected: "from",
      }),
      false
    )
  })

  it("enfoca el monto cuando el picker ya terminó de cerrar", () => {
    assert.equal(
      shouldFocusTransferAmount({
        isEdit: false,
        step: "amount",
        pickerIsClosed: true,
        alreadyFocused: false,
      }),
      true
    )
    assert.equal(
      shouldFocusTransferAmount({
        isEdit: false,
        step: "amount",
        pickerIsClosed: false,
        alreadyFocused: false,
      }),
      false
    )
    assert.equal(
      shouldFocusTransferAmount({
        isEdit: false,
        step: "amount",
        pickerIsClosed: true,
        alreadyFocused: true,
      }),
      false
    )
  })
})

describe("encabezados de los pickers de transferencia", () => {
  it("numeran origen y destino durante la creación guiada", () => {
    assert.deepEqual(
      transferDestinationPickerHeader({
        isEdit: false,
        guidedStep: "from",
        target: "from",
      }),
      {
        title: "Paso 1 de 3 · Cuenta de origen",
        description: "Elige de dónde sale el dinero.",
      }
    )
    assert.deepEqual(
      transferDestinationPickerHeader({
        isEdit: false,
        guidedStep: "to",
        target: "to",
      }),
      {
        title: "Paso 2 de 3 · Cuenta de destino",
        description: "Elige dónde recibirás el dinero.",
      }
    )
  })

  it("en edición o al reabrir fuera del paso no muestra número de paso", () => {
    assert.deepEqual(
      transferDestinationPickerHeader({
        isEdit: true,
        guidedStep: "from",
        target: "from",
      }),
      {
        title: "Cuenta de origen",
        description: "Elige de dónde sale el dinero.",
      }
    )
    assert.equal(
      transferDestinationPickerHeader({
        isEdit: false,
        guidedStep: "amount",
        target: "to",
      }).title,
      "Cuenta de destino"
    )
  })
})
