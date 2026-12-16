import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { RotateCcwIcon } from "lucide-react"

import { buildRecycleBinOptions } from "./recycle-bin-options.ts"

describe("buildRecycleBinOptions", () => {
  it("ofrece restaurar como acción rápida", () => {
    let restored = 0
    const [option] = buildRecycleBinOptions({
      disabled: false,
      onRestore: () => {
        restored += 1
      },
    })

    assert.equal(option?.title, "Restaurar")
    assert.equal(option?.icon, RotateCcwIcon)
    assert.equal(option?.quickAction, true)
    option?.onPress()
    assert.equal(restored, 1)
  })

  it("deshabilita restaurar mientras hay trabajo en curso", () => {
    const [option] = buildRecycleBinOptions({
      disabled: true,
      onRestore: () => {},
    })

    assert.equal(option?.disabled, true)
  })
})
