import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  clampWalletDragOffset,
  classifyWalletGesture,
  isWalletDragOnly,
  resolveWalletDragAxis,
  walletGestureDelta,
  WALLET_DRAG_LIMIT_PX,
  WALLET_TAP_SLOP_PX,
} from "./wallet-gesture.ts"

describe("resolveWalletDragAxis", () => {
  it("stays pending inside the tap slop", () => {
    assert.equal(resolveWalletDragAxis(0, 0), "pending")
    assert.equal(
      resolveWalletDragAxis(WALLET_TAP_SLOP_PX, -WALLET_TAP_SLOP_PX),
      "pending"
    )
  })

  it("starts dragging once a clearly horizontal move passes the slop", () => {
    assert.equal(resolveWalletDragAxis(-9, 2), "drag")
    assert.equal(resolveWalletDragAxis(120, -20), "drag")
  })

  it("rejects a vertical scroll and a diagonal gesture", () => {
    assert.equal(resolveWalletDragAxis(-2, -30), "reject")
    assert.equal(resolveWalletDragAxis(-20, 18), "reject")
  })
})

describe("clampWalletDragOffset", () => {
  it("keeps the drag inside the card limits", () => {
    assert.equal(clampWalletDragOffset(-500), -WALLET_DRAG_LIMIT_PX)
    assert.equal(clampWalletDragOffset(500), WALLET_DRAG_LIMIT_PX)
    assert.equal(clampWalletDragOffset(-40), -40)
  })
})

describe("classifyWalletGesture", () => {
  it("treats a short horizontal offset as a press", () => {
    assert.equal(classifyWalletGesture(0), "press")
    assert.equal(classifyWalletGesture(8), "press")
    assert.equal(classifyWalletGesture(-16), "press")
  })

  it("advances the stack on a strong swipe to the left", () => {
    assert.equal(classifyWalletGesture(-70), "next")
    assert.equal(classifyWalletGesture(-120), "next")
  })

  it("goes back on a strong swipe to the right", () => {
    assert.equal(classifyWalletGesture(70), "previous")
    assert.equal(classifyWalletGesture(120), "previous")
  })

  it("treats in-between drags as a press, not a dead zone", () => {
    assert.equal(classifyWalletGesture(-40), "press")
    assert.equal(classifyWalletGesture(30), "press")
  })
})

describe("walletGestureDelta", () => {
  it("maps the swipe direction to a stack step", () => {
    assert.equal(walletGestureDelta("next"), 1)
    assert.equal(walletGestureDelta("previous"), -1)
    assert.equal(walletGestureDelta("press"), 0)
  })
})

describe("isWalletDragOnly", () => {
  it("separates a tap from the drag that closes a swipe", () => {
    assert.equal(isWalletDragOnly(0), false)
    assert.equal(isWalletDragOnly(8), false)
    assert.equal(isWalletDragOnly(-9), true)
    assert.equal(isWalletDragOnly(120), true)
  })
})
