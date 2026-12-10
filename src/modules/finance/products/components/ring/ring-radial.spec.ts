import assert from "node:assert/strict"
import { describe, it } from "node:test"

import type { RingStackSlice } from "@/src/modules/finance/shared/lib/instruments/wallet/ring-stack"

import { ringRadialCategories, ringRadialMax } from "./ring-radial.ts"

function slice(
  input: Pick<
    RingStackSlice,
    "key" | "name" | "assetsValue" | "debtValue" | "value"
  >
): RingStackSlice {
  return {
    kind: "institution",
    monogram: "AB",
    logoUrl: null,
    color: "#123456",
    signedValue: input.value,
    amountLabel: "RD$ 1",
    debtLabel: input.debtValue > 0 ? "RD$ 1" : null,
    percent: 100,
    assetsPercent: 100,
    debtPercent: 100,
    percentLabel: "100%",
    ...input,
  }
}

describe("ringRadialCategories", () => {
  it("turns assets and debt into solid and pale segments", () => {
    const categories = ringRadialCategories([
      slice({
        key: "a",
        name: "Banco A",
        assetsValue: 80,
        debtValue: 20,
        value: 100,
      }),
    ])

    assert.equal(categories[0]?.key, "a")
    assert.deepEqual(categories[0]?.segments, [
      { label: "Activos", value: 80, color: "#123456" },
      {
        label: "Deuda",
        value: 20,
        color: "#123456",
        opacity: 0.3,
      },
    ])
  })

  it("omits the debt segment when there is no debt", () => {
    const categories = ringRadialCategories([
      slice({
        key: "a",
        name: "Banco A",
        assetsValue: 100,
        debtValue: 0,
        value: 100,
      }),
    ])

    assert.equal(categories[0]?.segments.length, 1)
  })
})

describe("ringRadialMax", () => {
  it("uses the largest gross ring and never returns zero", () => {
    assert.equal(
      ringRadialMax([
        slice({
          key: "a",
          name: "A",
          assetsValue: 10,
          debtValue: 0,
          value: 10,
        }),
        slice({
          key: "b",
          name: "B",
          assetsValue: 90,
          debtValue: 30,
          value: 120,
        }),
      ]),
      120
    )
    assert.equal(ringRadialMax([]), 1)
  })
})
