import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  CHART_GALLERY_ENTRIES,
  CHART_GALLERY_TYPES,
  chartGalleryEntry,
  isChartGalleryTypeId,
} from "./index.ts"

describe("chart gallery catalog", () => {
  it("lists every chart type once", () => {
    const ids = CHART_GALLERY_TYPES.map((type) => type.id)

    assert.equal(ids.length, 15)
    assert.equal(new Set(ids).size, ids.length)
  })

  it("gives every entry at least one variant with code", () => {
    for (const entry of CHART_GALLERY_ENTRIES) {
      assert.ok(entry.variants.length > 0, entry.type.id)
      for (const variant of entry.variants) {
        assert.ok(variant.code.length > 0, `${entry.type.id}/${variant.id}`)
        assert.equal(typeof variant.render, "function")
      }
    }
  })

  it("keeps variant ids unique inside a type", () => {
    for (const entry of CHART_GALLERY_ENTRIES) {
      const ids = entry.variants.map((variant) => variant.id)
      assert.equal(new Set(ids).size, ids.length, entry.type.id)
    }
  })

  it("looks up a type and rejects an unknown one", () => {
    assert.equal(chartGalleryEntry("bar")?.type.id, "bar")
    assert.equal(chartGalleryEntry("nope"), undefined)
    assert.equal(isChartGalleryTypeId("bar"), true)
    assert.equal(isChartGalleryTypeId("nope"), false)
  })
})
