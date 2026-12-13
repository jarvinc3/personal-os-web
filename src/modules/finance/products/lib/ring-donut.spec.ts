import assert from "node:assert/strict"
import { describe, it } from "node:test"

import type { RingStackSlice } from "@/src/modules/finance/shared/lib/instruments/wallet/ring-stack"
import { buildRingDonut } from "./ring-donut.ts"

function slice(
  key: string,
  value: number,
  color = "var(--chart-1)"
): RingStackSlice {
  return {
    key,
    kind: "institution",
    name: key,
    monogram: key.slice(0, 2).toUpperCase(),
    logoUrl: null,
    color,
    signedValue: value,
    amountLabel: `${value}`,
    assetsValue: value,
    debtValue: 0,
    debtLabel: null,
    value,
    percent: 0,
    assetsPercent: 0,
    debtPercent: 0,
    percentLabel: "0%",
  }
}

describe("buildRingDonut", () => {
  it("maps one segment per slice with its gross value and color", () => {
    const model = buildRingDonut(
      [slice("Banco", 300, "#111"), slice("Efectivo", 100, "#222")],
      null
    )

    assert.deepEqual(
      model.segments.map((segment) => segment.item),
      [
        { label: "Banco", value: 300, color: "#111" },
        { label: "Efectivo", value: 100, color: "#222" },
      ]
    )
    assert.deepEqual(
      model.segments.map((segment) => segment.slice.key),
      ["Banco", "Efectivo"]
    )
    assert.equal(model.activeIndex, null)
  })

  it("leaves slices without a balance out of the chart", () => {
    const model = buildRingDonut(
      [slice("Banco", 0), slice("Efectivo", 100)],
      null
    )

    assert.deepEqual(
      model.segments.map((segment) => segment.slice.key),
      ["Efectivo"]
    )
    assert.equal(model.segments.length, 1)
  })

  it("finds the selected segment among the drawn slices", () => {
    const model = buildRingDonut(
      [slice("Banco", 300), slice("Efectivo", 100), slice("Otro", 50)],
      "Otro"
    )

    assert.equal(model.activeIndex, 2)
  })

  it("has no selected segment when the key is absent or has no balance", () => {
    const model = buildRingDonut(
      [slice("Banco", 300), slice("Otro", 0)],
      "Otro"
    )

    assert.equal(model.activeIndex, null)
    assert.equal(buildRingDonut([slice("Banco", 300)], null).activeIndex, null)
  })
})
