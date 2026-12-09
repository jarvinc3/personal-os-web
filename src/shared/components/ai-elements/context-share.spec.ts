import assert from "node:assert/strict"
import { test } from "node:test"

import {
  CONTEXT_NEAR_LIMIT_SHARE,
  clampShare,
  contextStatusForShare,
  formatSharePercent,
  isShareNearLimit,
} from "./context-share.ts"

test("la parte usada queda entre cero y uno", () => {
  assert.equal(clampShare(75, 100), 0.75)
  assert.equal(clampShare(150, 100), 1)
  assert.equal(clampShare(-4, 100), 0)
})

test("un cupo que no es un número es un error de quien llama", () => {
  assert.throws(() => clampShare(Number.NaN, 100), /Cupo inválido/)
  assert.throws(() => clampShare(10, Number.NaN), /Cupo inválido/)
  assert.throws(() => clampShare(10, Number.POSITIVE_INFINITY), /Cupo inválido/)
})

test("un cupo en cero o negativo deja el medidor vacío", () => {
  assert.equal(clampShare(10, 0), 0)
  assert.equal(clampShare(10, -3), 0)
  assert.equal(clampShare(0, 100), 0)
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

test("el estado por defecto sale de la parte usada", () => {
  assert.equal(contextStatusForShare(0.5), "normal")
  assert.equal(contextStatusForShare(CONTEXT_NEAR_LIMIT_SHARE), "warning")
  assert.equal(contextStatusForShare(0.999), "warning")
  assert.equal(contextStatusForShare(1), "exhausted")
})
