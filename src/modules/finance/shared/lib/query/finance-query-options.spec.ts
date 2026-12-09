import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  buildFinanceListPath,
  buildFinanceQueryPath,
  infiniteListItems,
} from "./finance-query-options.ts"

describe("buildFinanceQueryPath", () => {
  it("deja fuera los parámetros vacíos", () => {
    assert.equal(
      buildFinanceQueryPath({
        endpoint: "/finance/transactions",
        params: { limit: 20, cursor: null, q: undefined, type: "" },
      }),
      "/finance/transactions?limit=20"
    )
  })

  it("devuelve el endpoint solo cuando no hay parámetros", () => {
    assert.equal(
      buildFinanceQueryPath({ endpoint: "/finance/transactions" }),
      "/finance/transactions"
    )
  })
})

describe("buildFinanceListPath", () => {
  it("agrega el cursor al final de una ruta con parámetros", () => {
    assert.equal(
      buildFinanceListPath({
        endpoint: "/finance/transactions",
        params: { limit: 20 },
        cursor: "a b",
      }),
      "/finance/transactions?limit=20&cursor=a%20b"
    )
  })

  it("abre la consulta del cursor cuando la ruta no trae parámetros", () => {
    assert.equal(
      buildFinanceListPath({
        endpoint: "/finance/transactions",
        cursor: "siguiente",
      }),
      "/finance/transactions?cursor=siguiente"
    )
  })

  it("no repite el cursor que venga en los parámetros", () => {
    assert.equal(
      buildFinanceListPath({
        endpoint: "/finance/transactions",
        params: { cursor: "viejo", limit: 20 },
        cursor: undefined,
      }),
      "/finance/transactions?limit=20"
    )
  })
})

describe("infiniteListItems", () => {
  it("junta las filas de todas las páginas cargadas", () => {
    assert.deepEqual(
      infiniteListItems({
        pages: [{ items: [1, 2] }, { items: [3] }],
      }),
      [1, 2, 3]
    )
  })

  it("devuelve una lista vacía antes de la primera página", () => {
    assert.deepEqual(infiniteListItems(undefined), [])
  })
})
