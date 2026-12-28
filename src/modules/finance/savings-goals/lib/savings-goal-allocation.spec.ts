import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { savingsGoalAllocationLabel } from "./savings-goal-allocation.ts"

describe("savingsGoalAllocationLabel", () => {
  it("keeps a return distinct from a contribution", () => {
    assert.equal(savingsGoalAllocationLabel("RETURN"), "Rendimiento")
    assert.equal(savingsGoalAllocationLabel("LOSS"), "Pérdida")
    assert.notEqual(savingsGoalAllocationLabel("RETURN"), "Aporte")
  })

  it("keeps the earmark allocation labels", () => {
    assert.equal(savingsGoalAllocationLabel("CONTRIBUTION"), "Aporte")
    assert.equal(savingsGoalAllocationLabel("WITHDRAWAL"), "Retiro")
  })
})
