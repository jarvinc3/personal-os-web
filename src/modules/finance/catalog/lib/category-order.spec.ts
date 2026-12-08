import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { mergeMovedIds } from "./category-order.ts"

describe("mergeMovedIds", () => {
  it("puts the moved ids first and keeps the rest in its local order", () => {
    const merged = mergeMovedIds(
      ["a", "b", "c", "d"],
      ["c", "a"],
      new Set(["a", "c"])
    )

    assert.deepEqual(merged, ["c", "a", "b", "d"])
  })

  it("keeps ids that were never rendered in the local order", () => {
    const merged = mergeMovedIds(["a", "b"], ["b", "a"], new Set(["a", "b"]))

    assert.deepEqual(merged, ["b", "a"])
  })

  it("drops the children of a collapsed group from the local order", () => {
    const merged = mergeMovedIds(
      ["parent", "child-1", "child-2"],
      ["parent"],
      new Set(["parent"])
    )

    assert.deepEqual(merged, ["parent", "child-1", "child-2"])
  })
})
