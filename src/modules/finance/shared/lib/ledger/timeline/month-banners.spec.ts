import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { monthBannerSrc } from "./month-banners.ts"

describe("monthBannerSrc", () => {
  it("maps each month to its banner", () => {
    assert.equal(monthBannerSrc(9), "/banners/banner-septiembre.png")
    assert.equal(monthBannerSrc(12), "/banners/banner-diciembre.png")
  })

  it("falls back to January for a month outside the calendar", () => {
    assert.equal(monthBannerSrc(0), "/banners/banner-enero.png")
    assert.equal(monthBannerSrc(13), "/banners/banner-enero.png")
  })
})
