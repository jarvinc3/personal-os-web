import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  PULL_CLOSE_DISTANCE,
  pullHintText,
  shouldCloseOnPullRelease,
  shouldOfferPullToClose,
} from "./agent-chat-pull.ts"

describe("shouldOfferPullToClose", () => {
  it("offers the pull only at the end of a scrollable chat", () => {
    assert.equal(shouldOfferPullToClose({ start: true, end: false }), true)
  })

  it("does not offer it in a short chat that does not scroll", () => {
    assert.equal(shouldOfferPullToClose({ start: false, end: false }), false)
  })

  it("does not offer it while there are messages below", () => {
    assert.equal(shouldOfferPullToClose({ start: false, end: true }), false)
  })
})

describe("pull release", () => {
  it("closes only after the full distance", () => {
    assert.equal(shouldCloseOnPullRelease(PULL_CLOSE_DISTANCE), true)
    assert.equal(shouldCloseOnPullRelease(PULL_CLOSE_DISTANCE - 1), false)
  })

  it("shows the hint below the last message while pulling", () => {
    assert.equal(pullHintText(0), null)
    assert.equal(pullHintText(20), "Tira para cerrar")
    assert.equal(pullHintText(PULL_CLOSE_DISTANCE), "Suelta para cerrar")
  })
})
