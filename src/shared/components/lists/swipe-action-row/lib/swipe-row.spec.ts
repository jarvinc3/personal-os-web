import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  clampSwipeRowOffset,
  resolveSwipeRowDecision,
  shouldOpenSwipeRow,
  swipeRowActionsWidth,
  SWIPE_ROW_ACTION_WIDTH_PX,
  SWIPE_ROW_DECISION_PX,
} from "./swipe-row"

describe("swipeRowActionsWidth", () => {
  it("suma una acción por cada acción revelada", () => {
    assert.equal(swipeRowActionsWidth(1), SWIPE_ROW_ACTION_WIDTH_PX)
    assert.equal(swipeRowActionsWidth(2), SWIPE_ROW_ACTION_WIDTH_PX * 2)
  })

  it("rechaza más de dos acciones, que la fila no admite", () => {
    assert.throws(() => swipeRowActionsWidth(3), /una o dos acciones/)
    assert.throws(() => swipeRowActionsWidth(0), /una o dos acciones/)
  })
})

describe("resolveSwipeRowDecision", () => {
  it("espera mientras el dedo no sale del umbral", () => {
    assert.equal(resolveSwipeRowDecision(4, 4), "pending")
    assert.equal(
      resolveSwipeRowDecision(SWIPE_ROW_DECISION_PX - 1, 0),
      "pending"
    )
  })

  it("acepta un gesto claramente horizontal hacia la izquierda", () => {
    assert.equal(resolveSwipeRowDecision(-40, 8), "swipe")
    assert.equal(resolveSwipeRowDecision(-13, 4), "swipe")
  })

  it("no activa el gesto con un roce diagonal que ya se va al scroll", () => {
    assert.equal(resolveSwipeRowDecision(-40, 25), "reject")
    assert.equal(resolveSwipeRowDecision(-13, 8), "reject")
  })

  it("deja al scroll un gesto hacia arriba o hacia abajo", () => {
    assert.equal(resolveSwipeRowDecision(-6, -40), "reject")
    assert.equal(resolveSwipeRowDecision(-40, 40), "reject")
  })

  it("trata el gesto horizontal hacia la derecha como deslizamiento para cerrar", () => {
    assert.equal(resolveSwipeRowDecision(40, 4), "swipe")
  })
})

describe("clampSwipeRowOffset", () => {
  it("no deja pasar del ancho de las acciones", () => {
    assert.equal(clampSwipeRowOffset(-400, 2), -SWIPE_ROW_ACTION_WIDTH_PX * 2)
  })

  it("no deja arrastrar hacia la derecha", () => {
    assert.equal(clampSwipeRowOffset(60, 1), 0)
  })
})

describe("shouldOpenSwipeRow", () => {
  it("queda abierta al pasar el umbral", () => {
    assert.equal(
      shouldOpenSwipeRow({ offsetX: -60, velocityX: 0, actionCount: 1 }),
      true
    )
  })

  it("vuelve a su sitio si el deslizamiento no llega", () => {
    assert.equal(
      shouldOpenSwipeRow({ offsetX: -12, velocityX: 0, actionCount: 2 }),
      false
    )
  })

  it("un tirón rápido abre la fila aunque no llegue al umbral", () => {
    assert.equal(
      shouldOpenSwipeRow({ offsetX: -20, velocityX: -1.2, actionCount: 2 }),
      true
    )
  })

  it("un tirón hacia la derecha la cierra aunque esté abierta", () => {
    assert.equal(
      shouldOpenSwipeRow({ offsetX: -120, velocityX: 1.2, actionCount: 2 }),
      false
    )
  })
})
