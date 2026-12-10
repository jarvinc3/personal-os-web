import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  areaPath,
  arcPath,
  chartMax,
  clamp,
  formatChartValue,
  percentage,
  pointsAttribute,
  prefixSums,
  polar,
  roundSector,
  sectorPath,
  smoothPath,
  textAnchorFor,
} from "./geometry.ts"

describe("clamp", () => {
  it("keeps values inside the range", () => {
    assert.equal(clamp(0.4), 0.4)
    assert.equal(clamp(-1), 0)
    assert.equal(clamp(2), 1)
  })

  it("turns non-finite values into the minimum", () => {
    assert.equal(clamp(Number.NaN), 0)
    assert.equal(clamp(Number.POSITIVE_INFINITY, 2, 4), 2)
  })
})

describe("polar", () => {
  it("starts at the top and moves clockwise", () => {
    const [topX, topY] = polar({
      radius: 10,
      angle: -Math.PI / 2,
      centerX: 50,
      centerY: 50,
    })
    const [rightX, rightY] = polar({
      radius: 10,
      angle: 0,
      centerX: 50,
      centerY: 50,
    })

    assert.ok(Math.abs(topX - 50) < 0.0001)
    assert.ok(Math.abs(topY - 40) < 0.0001)
    assert.ok(Math.abs(rightX - 60) < 0.0001)
    assert.ok(Math.abs(rightY - 50) < 0.0001)
  })
})

describe("textAnchorFor", () => {
  it("anchors labels by their side of the circle", () => {
    assert.equal(textAnchorFor(1), "start")
    assert.equal(textAnchorFor(-1), "end")
    assert.equal(textAnchorFor(0), "middle")
  })
})

describe("arcPath", () => {
  it("draws a short arc and flags a long one", () => {
    assert.match(
      arcPath({
        centerX: 50,
        centerY: 50,
        radius: 20,
        startAngle: 0,
        endAngle: Math.PI / 2,
      }),
      /A20 20 0 0 1/
    )
    assert.match(
      arcPath({
        centerX: 50,
        centerY: 50,
        radius: 20,
        startAngle: 0,
        endAngle: Math.PI * 1.5,
      }),
      /A20 20 0 1 1/
    )
  })

  it("returns an empty path for a zero sweep", () => {
    assert.equal(
      arcPath({
        centerX: 50,
        centerY: 50,
        radius: 20,
        startAngle: 1,
        endAngle: 1,
      }),
      ""
    )
    assert.equal(
      arcPath({
        centerX: 50,
        centerY: 50,
        radius: 0,
        startAngle: 0,
        endAngle: 1,
      }),
      ""
    )
  })
})

describe("sectorPath", () => {
  it("closes the annular sector", () => {
    const path = sectorPath({
      centerX: 50,
      centerY: 50,
      innerRadius: 20,
      outerRadius: 40,
      startAngle: 0,
      endAngle: Math.PI / 2,
    })

    assert.match(path, /^M/)
    assert.match(path, /A40 40 0 0 1/)
    assert.match(path, /A20 20 0 0 0/)
    assert.match(path, /Z$/)
  })
})

describe("roundSector", () => {
  it("keeps the path closed and finite", () => {
    const path = roundSector({
      center: 50,
      innerRadius: 20,
      outerRadius: 40,
      startAngle: 0,
      endAngle: Math.PI / 3,
      cornerRadius: 8,
    })

    assert.match(path, /^M/)
    assert.match(path, /Z$/)
    assert.doesNotMatch(path, /NaN/)
  })

  it("caps the corner instead of flipping the inner arc", () => {
    const path = roundSector({
      center: 50,
      innerRadius: 39,
      outerRadius: 40,
      startAngle: 0,
      endAngle: 0.001,
      cornerRadius: 20,
    })

    assert.doesNotMatch(path, /NaN/)
  })
})

describe("smoothPath", () => {
  it("handles empty, one point and several points", () => {
    assert.equal(smoothPath([]), "")
    assert.equal(smoothPath([[1, 2]]), "M1 2")
    assert.equal(
      smoothPath([
        [0, 0],
        [10, 10],
        [20, 0],
      ]),
      "M0 0Q10 10 15 5L20 0"
    )
  })
})

describe("areaPath", () => {
  it("joins the top curve with the bottom line", () => {
    const path = areaPath(
      [
        [0, 10],
        [10, 0],
      ],
      [
        [10, 20],
        [0, 20],
      ]
    )

    assert.match(path, /^M0 10/)
    assert.match(path, /L0 20Z$/)
  })
})

describe("chartMax", () => {
  it("adds headroom and never drops below one", () => {
    assert.equal(chartMax([10], 1.1), 11)
    assert.equal(chartMax([], 1.1), 1)
    assert.equal(chartMax([0]), 1)
  })
})

describe("formatChartValue", () => {
  it("rounds large numbers and keeps one decimal for small ones", () => {
    assert.equal(formatChartValue(10.4), "10")
    assert.equal(formatChartValue(4.26), "4.3")
    assert.equal(formatChartValue(Number.NaN), "0")
  })
})

describe("percentage", () => {
  it("clamps the share and protects a zero total", () => {
    assert.equal(percentage(25, 100), 25)
    assert.equal(percentage(150, 100), 100)
    assert.equal(percentage(25, 0), 0)
  })
})

describe("prefixSums", () => {
  it("sums the values before each position", () => {
    assert.deepEqual(prefixSums([2, 3, 4]), [0, 2, 5])
    assert.deepEqual(prefixSums([]), [])
  })
})

describe("pointsAttribute", () => {
  it("writes SVG polygon points", () => {
    assert.equal(
      pointsAttribute([
        [0, 1],
        [2, 3],
      ]),
      "0,1 2,3"
    )
  })
})
