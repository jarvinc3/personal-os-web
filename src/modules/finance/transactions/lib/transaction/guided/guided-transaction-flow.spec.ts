import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  initialGuidedStep,
  nextGuidedStep,
  shouldFocusGuidedAmount,
  shouldOpenGuidedPicker,
} from "./guided-transaction-flow.ts"

describe("flujo guiado de nueva transacción", () => {
  it("avanza categoría -> destino -> monto -> listo", () => {
    const initial = initialGuidedStep(false)
    assert.equal(initial, "category")

    const destination = nextGuidedStep(initial, "categorySelected", false)
    assert.equal(destination, "destination")

    const amount = nextGuidedStep(destination, "destinationSelected", false)
    assert.equal(amount, "amount")

    const done = nextGuidedStep(amount, "amountCommitted", false)
    assert.equal(done, "done")
  })

  it("no repite pasos si llega un evento fuera de orden", () => {
    assert.equal(
      nextGuidedStep("category", "destinationSelected", false),
      "amount"
    )
    assert.equal(nextGuidedStep("amount", "categorySelected", false), "amount")
    assert.equal(nextGuidedStep("done", "categorySelected", false), "done")
  })

  it("en edición arranca y se queda en listo", () => {
    assert.equal(initialGuidedStep(true), "done")
    assert.equal(nextGuidedStep("category", "categorySelected", true), "done")
    assert.equal(
      nextGuidedStep("destination", "destinationSelected", true),
      "done"
    )
  })

  it("abre el picker del paso solo una vez y con el anterior cerrado", () => {
    assert.equal(
      shouldOpenGuidedPicker({
        isEdit: false,
        step: "category",
        stepToOpen: "category",
        pickerIsClosed: true,
        alreadyOpened: false,
      }),
      true
    )
    assert.equal(
      shouldOpenGuidedPicker({
        isEdit: false,
        step: "destination",
        stepToOpen: "destination",
        pickerIsClosed: false,
        alreadyOpened: false,
      }),
      false
    )
    assert.equal(
      shouldOpenGuidedPicker({
        isEdit: false,
        step: "destination",
        stepToOpen: "destination",
        pickerIsClosed: true,
        alreadyOpened: true,
      }),
      false
    )
    assert.equal(
      shouldOpenGuidedPicker({
        isEdit: true,
        step: "destination",
        stepToOpen: "destination",
        pickerIsClosed: true,
        alreadyOpened: false,
      }),
      false
    )
  })

  it("enfoca el monto una sola vez cuando el picker ya se cerró", () => {
    assert.equal(
      shouldFocusGuidedAmount({
        isEdit: false,
        step: "amount",
        pickerIsClosed: true,
        alreadyFocused: false,
      }),
      true
    )
    assert.equal(
      shouldFocusGuidedAmount({
        isEdit: false,
        step: "amount",
        pickerIsClosed: false,
        alreadyFocused: false,
      }),
      false
    )
    assert.equal(
      shouldFocusGuidedAmount({
        isEdit: false,
        step: "amount",
        pickerIsClosed: true,
        alreadyFocused: true,
      }),
      false
    )
    assert.equal(
      shouldFocusGuidedAmount({
        isEdit: false,
        step: "destination",
        pickerIsClosed: true,
        alreadyFocused: false,
      }),
      false
    )
  })
})
