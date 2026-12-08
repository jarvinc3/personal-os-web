import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  formatRatePercentLabel,
  percentToRateFraction,
  rateFractionToPercent,
} from "./interest-rate.ts"

describe("percentToRateFraction", () => {
  it("converts UI 12% to API fraction 0.12 (number, not 12)", () => {
    const result = percentToRateFraction("12")
    assert.equal(result.ok, true)
    if (!result.ok) {
      return
    }
    assert.equal(result.interestRate, 0.12)
    assert.equal(typeof result.interestRate, "number")
    assert.notEqual(result.interestRate, 12)
  })

  it("omits empty input (null ≠ 0)", () => {
    const result = percentToRateFraction("  ")
    assert.equal(result.ok, true)
    if (!result.ok) {
      return
    }
    assert.equal("interestRate" in result, false)
  })

  it("sends 0 for 0%", () => {
    const result = percentToRateFraction("0")
    assert.equal(result.ok, true)
    if (!result.ok) {
      return
    }
    assert.equal(result.interestRate, 0)
  })

  it("rejects percent above 100", () => {
    const result = percentToRateFraction("120")
    assert.equal(result.ok, false)
  })

  it("rejects text that is not a number", () => {
    assert.deepEqual(percentToRateFraction("doce"), {
      ok: false,
      error: "Tasa inválida",
    })
  })

  it("rejects a negative percent", () => {
    assert.deepEqual(percentToRateFraction("-1"), {
      ok: false,
      error: "La tasa anual va de 0 a 100%",
    })
  })
})

describe("rateFractionToPercent", () => {
  it('shows API "0.12" as 12, not as 0.12%', () => {
    assert.equal(rateFractionToPercent("0.12"), "12")
    assert.equal(formatRatePercentLabel("0.12"), "12%")
    assert.notEqual(formatRatePercentLabel("0.12"), "0.12%")
  })

  it("reads a numeric fraction and keeps its decimals", () => {
    assert.equal(rateFractionToPercent(0.125), "12.5")
    assert.equal(formatRatePercentLabel(0.125), "12.5%")
  })

  it("treats a blank string and unreadable text as missing", () => {
    assert.equal(rateFractionToPercent("   "), null)
    assert.equal(rateFractionToPercent("no disponible"), null)
  })

  it("keeps null distinct from zero", () => {
    assert.equal(rateFractionToPercent(null), null)
    assert.equal(formatRatePercentLabel(null), "Sin tasa")
    assert.equal(rateFractionToPercent("0"), "0")
    assert.equal(formatRatePercentLabel("0"), "0%")
  })
})
