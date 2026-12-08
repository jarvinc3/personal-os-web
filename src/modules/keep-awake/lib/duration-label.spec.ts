import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { durationMinutesLabel } from "./duration-label.ts"

describe("durationMinutesLabel", () => {
  it("labels a duration under an hour in minutes", () => {
    assert.equal(durationMinutesLabel(45), "45 min")
    assert.equal(durationMinutesLabel(0), "0 min")
  })

  it("drops the minutes when the duration is whole hours", () => {
    assert.equal(durationMinutesLabel(60), "1 h")
    assert.equal(durationMinutesLabel(120), "2 h")
  })

  it("keeps hours and minutes together", () => {
    assert.equal(durationMinutesLabel(90), "1 h 30 min")
    assert.equal(durationMinutesLabel(135), "2 h 15 min")
  })
})
