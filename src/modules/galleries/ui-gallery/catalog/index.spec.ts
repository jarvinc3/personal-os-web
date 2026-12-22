import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { galleryComponent } from "@/src/modules/galleries/ui-gallery/catalog/index"

describe("galería de Command", () => {
  it("registra la ficha con sus demos y la API canónica", () => {
    const doc = galleryComponent("command")

    assert.equal(doc.category, "overlays")
    assert.ok(doc.demos.length > 0)
    assert.match(doc.importPath, /shared\/components\/ui\/command/)
    for (const name of [
      "Command",
      "CommandDialog",
      "CommandInput",
      "CommandList",
      "CommandEmpty",
      "CommandGroup",
      "CommandItem",
      "CommandSeparator",
      "CommandShortcut",
    ]) {
      assert.ok(
        name === doc.name || doc.subcomponents.includes(name),
        `falta ${name} en la ficha de galería`
      )
    }
  })
})
