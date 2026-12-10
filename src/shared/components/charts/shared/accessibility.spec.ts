import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  describeChart,
  describeMatrix,
  describeSeries,
  progressLabel,
} from "./accessibility.ts"

describe("describeChart", () => {
  it("lists the labels with their values and unit", () => {
    assert.equal(
      describeChart("Ventas", [
        { label: "Ene", value: 3.2 },
        { label: "Feb", value: 4 },
      ]),
      "Ventas. Ene 3.2, Feb 4."
    )
    assert.equal(describeChart("Ventas", []), "Ventas. Sin datos.")
  })

  it("summarizes long series instead of listing everything", () => {
    const items = Array.from({ length: 15 }, (_, index) => ({
      label: `Día ${index + 1}`,
      value: index,
    }))

    assert.match(describeChart("Serie", items), /y 3 más/)
  })
})

describe("describeSeries", () => {
  it("returns an empty summary without labels or series", () => {
    assert.equal(
      describeSeries({ title: "Líneas", labels: [], series: [] }),
      "Líneas. Sin datos."
    )
    assert.equal(
      describeSeries({
        title: "Líneas",
        labels: ["Ene"],
        series: [],
      }),
      "Líneas. Sin datos."
    )
  })

  it("groups values by series", () => {
    assert.equal(
      describeSeries({
        title: "Líneas",
        labels: ["Ene", "Feb"],
        series: [
          { label: "Web", values: [10, 20] },
          { label: "App", values: [5, 8] },
        ],
      }),
      "Líneas. Web: Ene 10, Feb 20. App: Ene 5, Feb 8."
    )
  })
})

describe("describeMatrix", () => {
  it("returns an empty summary without values", () => {
    assert.equal(
      describeMatrix({
        title: "Mapa",
        rows: ["L"],
        cols: ["1"],
        values: [],
      }),
      "Mapa. Sin datos."
    )
  })

  it("summarizes rows, columns and the intensity range", () => {
    assert.equal(
      describeMatrix({
        title: "Mapa",
        rows: ["L", "M"],
        cols: ["1", "2"],
        values: [
          [0.2, 0.8],
          [0.4, 1],
        ],
      }),
      "Mapa. 2 filas por 2 columnas, de 20% a 100%."
    )
  })
})

describe("progressLabel", () => {
  it("rounds the share and protects a zero total", () => {
    assert.equal(progressLabel(1, 3), "33%")
    assert.equal(progressLabel(1, 0), "0%")
  })
})
