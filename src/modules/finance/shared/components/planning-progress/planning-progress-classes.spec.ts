import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { planningProgressClassName } from "./planning-progress-classes.ts"

const base = {
  variant: "compact" as const,
  selected: false,
  disabled: false,
  interactive: false,
}

describe("planningProgressClassName", () => {
  it("atenúa la card que la selección descarta", () => {
    const className = planningProgressClassName({
      ...base,
      selection: { selected: false, dimmed: true },
    })
    assert.match(className, /opacity-60/)
  })

  it("deja la card apagada cuando no se puede usar", () => {
    const className = planningProgressClassName({ ...base, disabled: true })
    assert.match(className, /pointer-events-none opacity-50/)
    assert.doesNotMatch(className, /cursor-pointer/)
  })

  it("no añade nada extra en una card quieta", () => {
    const className = planningProgressClassName(base)
    assert.doesNotMatch(className, /opacity-60/)
    assert.doesNotMatch(className, /opacity-50/)
    assert.doesNotMatch(className, /cursor-pointer/)
  })
})
