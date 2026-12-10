import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { CHART_GALLERY_TYPE_IDS, isChartGalleryTypeId } from "./ids.ts"

describe("chart gallery type ids", () => {
  it("keeps every type id once", () => {
    assert.equal(CHART_GALLERY_TYPE_IDS.length, 15)
    assert.equal(
      new Set(CHART_GALLERY_TYPE_IDS).size,
      CHART_GALLERY_TYPE_IDS.length
    )
  })

  it("validates the [type] route without touching the client catalog", () => {
    assert.equal(isChartGalleryTypeId("bar"), true)
    assert.equal(isChartGalleryTypeId("radial-bar"), true)
    assert.equal(isChartGalleryTypeId("nope"), false)
  })
})
