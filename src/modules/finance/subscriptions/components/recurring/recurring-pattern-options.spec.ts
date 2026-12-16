import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { CheckIcon, XIcon } from "lucide-react"

import { buildRecurringPatternOptions } from "./recurring-pattern-options.ts"

function actionsOf() {
  const calls: string[] = []
  return {
    calls,
    actions: {
      onConfirm: () => calls.push("confirm"),
      onDismiss: () => calls.push("dismiss"),
    },
  }
}

describe("buildRecurringPatternOptions", () => {
  it("ofrece confirmar y descartar un cobro detectado", () => {
    const { actions } = actionsOf()

    const options = buildRecurringPatternOptions({
      status: "SUGGESTED",
      busy: false,
      actions,
    })

    assert.deepEqual(
      options.map((option) => option.id),
      ["confirm", "dismiss"]
    )
    assert.deepEqual(
      options.map((option) => option.icon),
      [CheckIcon, XIcon]
    )
    assert.equal(
      options.every((option) => option.quickAction),
      true
    )
  })

  it("deshabilita las acciones mientras corre una de ellas", () => {
    const { actions } = actionsOf()

    const options = buildRecurringPatternOptions({
      status: "SUGGESTED",
      busy: true,
      actions,
    })

    assert.equal(
      options.every((option) => option.disabled),
      true
    )
  })

  it("un patrón ya confirmado o descartado no tiene acciones", () => {
    const { actions } = actionsOf()

    for (const status of ["CONFIRMED", "DISMISSED"] as const) {
      assert.deepEqual(
        buildRecurringPatternOptions({ status, busy: false, actions }),
        []
      )
    }
  })

  it("llama a la acción elegida", () => {
    const { actions, calls } = actionsOf()
    const options = buildRecurringPatternOptions({
      status: "SUGGESTED",
      busy: false,
      actions,
    })

    options[0]?.onPress()

    assert.deepEqual(calls, ["confirm"])
  })
})
