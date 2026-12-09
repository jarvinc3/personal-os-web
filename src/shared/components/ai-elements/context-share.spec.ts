import assert from "node:assert/strict"
import { test } from "node:test"

import {
  CONTEXT_NEAR_LIMIT_SHARE,
  clampShare,
  formatSharePercent,
  isShareNearLimit,
} from "./context-share.ts"

test("la parte usada queda entre cero y uno", () => {
  assert.equal(clampShare(75, 100), 0.75)
  assert.equal(clampShare(150, 100), 1)
  assert.equal(clampShare(-4, 100), 0)
  assert.equal(clampShare(Number.NaN, 100), 0)
})

test("un cupo en cero o inválido deja el medidor vacío", () => {
  assert.equal(clampShare(10, 0), 0)
  assert.equal(clampShare(10, -3), 0)
  assert.equal(clampShare(10, Number.POSITIVE_INFINITY), 0)
})

test("el porcentaje se redondea y lleva el espacio de la tipografía", () => {
  assert.equal(formatSharePercent(0.741), "74 %")
  assert.equal(formatSharePercent(0.745), "75 %")
  assert.equal(formatSharePercent(0), "0 %")
  assert.equal(formatSharePercent(1), "100 %")
  assert.equal(formatSharePercent(1.4), "100 %")
  assert.equal(formatSharePercent(-0.2), "0 %")
})

test("el aviso de cupo bajo empieza en el umbral", () => {
  assert.equal(isShareNearLimit(CONTEXT_NEAR_LIMIT_SHARE - 0.01), false)
  assert.equal(isShareNearLimit(CONTEXT_NEAR_LIMIT_SHARE), true)
  assert.equal(isShareNearLimit(1), true)
})
