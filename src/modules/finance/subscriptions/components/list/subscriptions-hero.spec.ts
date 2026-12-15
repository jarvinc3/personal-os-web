import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { describe, it } from "node:test"
import { fileURLToPath } from "node:url"

const HERO_FILE = join(
  dirname(fileURLToPath(import.meta.url)),
  "subscriptions-hero.tsx"
)

describe("subscriptions hero", () => {
  it("keeps the calendar shortcut out of the header", () => {
    const source = readFileSync(HERO_FILE, "utf8")

    assert.doesNotMatch(source, /Calendario/)
    assert.doesNotMatch(source, /financeSubscriptionsCalendar/)
  })
})
