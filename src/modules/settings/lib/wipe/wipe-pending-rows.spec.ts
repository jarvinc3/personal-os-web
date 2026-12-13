import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { ApiError } from "@/src/config/api-client"
import type { PendingDataWipeBranch } from "@/src/modules/settings/lib/wipe/pending-data-wipe"
import {
  isWipeCountsChangedError,
  pendingWipeRows,
} from "@/src/modules/settings/lib/wipe/wipe-pending-rows"
import type { DataAppBranches } from "@/src/modules/settings/types/wipe.types"

const SNAPSHOT: PendingDataWipeBranch[] = [
  { id: "finance.movements", label: "Movimientos", count: 10 },
  { id: "finance.balances", label: "Saldos", count: 4 },
]

function groupsWith(counts: Record<string, number>): DataAppBranches[] {
  return [
    {
      app: "finance",
      branches: Object.entries(counts).map(([id, count]) => ({
        id,
        label: id,
        count,
        includes: [],
      })),
    },
  ]
}

describe("isWipeCountsChangedError", () => {
  it("solo el 409 del vaciado cuenta como conteos cambiados", () => {
    assert.equal(isWipeCountsChangedError(new ApiError(409, "conflict")), true)
    assert.equal(isWipeCountsChangedError(new ApiError(500, "boom")), false)
    assert.equal(isWipeCountsChangedError(new Error("conflict")), false)
    assert.equal(isWipeCountsChangedError(null), false)
  })
})

describe("pendingWipeRows", () => {
  it("toma el conteo vivo de cada rama", () => {
    const rows = pendingWipeRows({
      branches: SNAPSHOT,
      groups: groupsWith({ "finance.movements": 12, "finance.balances": 4 }),
    })

    assert.deepEqual(
      rows.map((row) => row.count),
      [12, 4]
    )
  })

  it("conserva el conteo guardado cuando la rama no viene en la lista nueva", () => {
    const rows = pendingWipeRows({
      branches: SNAPSHOT,
      groups: groupsWith({ "finance.movements": 3 }),
    })

    assert.deepEqual(
      rows.map((row) => row.count),
      [3, 4]
    )
  })

  it("sin datos frescos no rompe la lista", () => {
    assert.deepEqual(
      pendingWipeRows({ branches: SNAPSHOT, groups: [] }),
      SNAPSHOT
    )
  })
})
