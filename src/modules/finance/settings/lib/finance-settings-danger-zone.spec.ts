import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { resolveFinanceDangerZoneState } from "./finance-settings-danger-zone.ts"

describe("resolveFinanceDangerZoneState", () => {
  it("no muestra la zona mientras las ramas cargan", () => {
    assert.equal(
      resolveFinanceDangerZoneState({
        isPending: true,
        isError: true,
        hasBranches: true,
      }),
      "loading"
    )
  })

  it("avisa del fallo aunque no haya ramas", () => {
    assert.equal(
      resolveFinanceDangerZoneState({
        isPending: false,
        isError: true,
        hasBranches: false,
      }),
      "error"
    )
  })

  it("deja la zona lista solo cuando hay ramas de Finanzas", () => {
    assert.equal(
      resolveFinanceDangerZoneState({
        isPending: false,
        isError: false,
        hasBranches: true,
      }),
      "ready"
    )
    assert.equal(
      resolveFinanceDangerZoneState({
        isPending: false,
        isError: false,
        hasBranches: false,
      }),
      "empty"
    )
  })
})
