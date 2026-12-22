import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { act, createElement } from "react"

import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

type SearchFieldModule =
  typeof import("@/src/modules/finance/shared/components/pickers/shared/picker-search-field")

let dom: Awaited<ReturnType<typeof installTestDom>>
let searchField: SearchFieldModule

before(async () => {
  dom = await installTestDom()
  searchField =
    await import("@/src/modules/finance/shared/components/pickers/shared/picker-search-field")
})

beforeEach(async () => {
  await dom.render(null)
})

after(async () => {
  await dom?.cleanup()
})

function writeIntoInput(input: HTMLInputElement, value: string): void {
  const setter = Object.getOwnPropertyDescriptor(
    window.HTMLInputElement.prototype,
    "value"
  )?.set
  assert.ok(setter, "falta el setter de valor del input")
  setter.call(input, value)
  input.dispatchEvent(new window.Event("input", { bubbles: true }))
}

describe("PickerSearchField", () => {
  it("queda sticky sobre la superficie del drawer y emite los cambios", async () => {
    const changes: string[] = []
    await dom.render(
      createElement(searchField.PickerSearchField, {
        value: "ab",
        onValueChange: (value) => changes.push(value),
        placeholder: "Buscar comercio",
        ariaLabel: "Buscar comercio",
      })
    )

    const input = document.querySelector<HTMLInputElement>(
      'input[aria-label="Buscar comercio"]'
    )
    assert.ok(input, "falta el input de búsqueda")
    assert.equal(input.type, "search")
    assert.equal(input.value, "ab")
    assert.equal(input.getAttribute("placeholder"), "Buscar comercio")
    const wrapper = input.closest<HTMLElement>("div[class*='sticky']")
    assert.ok(wrapper, "falta el contenedor sticky")
    assert.match(wrapper.className, /sticky -top-4 z-10/)
    assert.match(wrapper.className, /bg-popover/)
    assert.match(wrapper.className, /-mx-4/)
    assert.match(wrapper.className, /-mt-4/)
    assert.match(wrapper.className, /px-4/)
    assert.match(wrapper.className, /pt-6/)
    assert.match(wrapper.className, /pb-2/)

    await act(async () => {
      writeIntoInput(input, "abc")
    })

    assert.deepEqual(changes, ["abc"])
  })
})
