import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { SETTINGS_SHEET_KEYS } from "@/src/modules/settings/constants/sheet-keys"

describe("settings sheet keys", () => {
  it("keeps the profile account sheet apart from the finance account key", () => {
    assert.notEqual(SETTINGS_SHEET_KEYS.account, "account-sheet")
  })

  it("does not repeat keys inside the settings sheets", () => {
    const values = Object.values(SETTINGS_SHEET_KEYS)
    assert.equal(new Set(values).size, values.length)
  })
})
