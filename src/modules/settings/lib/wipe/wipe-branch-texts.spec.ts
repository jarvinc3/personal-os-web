import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { wipeAppCopy } from "./wipe-branch-texts.ts"

describe("wipeAppCopy", () => {
  it("usa el nombre del API cuando la app no tiene texto propio", () => {
    const copy = wipeAppCopy("receipts")

    assert.equal(copy.label, "receipts")
    assert.ok(copy.icon)
  })
})
