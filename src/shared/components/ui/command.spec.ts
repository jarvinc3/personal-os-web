import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { act, createElement, useState } from "react"

import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

type CommandModule = typeof import("@/src/shared/components/ui/command")

let command: CommandModule
let dom: Awaited<ReturnType<typeof installTestDom>>

before(async () => {
  dom = await installTestDom()
  command = await import("@/src/shared/components/ui/command")
})

beforeEach(async () => {
  await dom.render(null)
})

after(async () => {
  await dom?.cleanup()
})

function ControlledInput({ initial }: { initial: string }) {
  const [value, setValue] = useState(initial)
  return createElement(
    command.Command,
    { shouldFilter: false },
    createElement(command.CommandInput, {
      value,
      onValueChange: setValue,
      "aria-label": "Buscar",
      trailing: value
        ? createElement(
            "button",
            {
              type: "button",
              "aria-label": "Limpiar búsqueda",
              onClick: () => setValue(""),
            },
            "X"
          )
        : null,
    })
  )
}

describe("Command", () => {
  it("muestra un input de texto y un solo control para limpiar", async () => {
    await dom.render(createElement(ControlledInput, { initial: "comida" }))

    const input = document.querySelector<HTMLInputElement>(
      "[data-slot='command-input']"
    )
    assert.ok(input)
    assert.equal(input.type, "text")

    const clearButtons = Array.from(
      document.querySelectorAll<HTMLButtonElement>(
        "button[aria-label='Limpiar búsqueda']"
      )
    )
    assert.equal(clearButtons.length, 1)

    await act(async () => {
      clearButtons[0]?.click()
    })

    assert.equal(input.value, "")
    assert.equal(
      document.querySelectorAll("button[aria-label='Limpiar búsqueda']").length,
      0
    )
  })

  it("elige con clic y con el teclado", async () => {
    const selected: string[] = []
    await dom.render(
      createElement(
        command.Command,
        { shouldFilter: false },
        createElement(command.CommandInput, {
          "aria-label": "Buscar",
          autoFocus: true,
        }),
        createElement(
          command.CommandList,
          null,
          createElement(
            command.CommandGroup,
            { heading: "Resultados" },
            createElement(
              command.CommandItem,
              { value: "a", onSelect: (value: string) => selected.push(value) },
              "Primero"
            ),
            createElement(
              command.CommandItem,
              { value: "b", onSelect: (value: string) => selected.push(value) },
              "Segundo"
            )
          )
        )
      )
    )

    await dom.waitForScreen(() => {
      assert.equal(
        document.querySelectorAll("[data-slot='command-item']").length,
        2
      )
    })

    const items = Array.from(
      document.querySelectorAll<HTMLElement>("[data-slot='command-item']")
    )
    await act(async () => {
      items[1]?.click()
    })
    assert.deepEqual(selected, ["b"])

    const input = document.querySelector<HTMLInputElement>(
      "[data-slot='command-input']"
    )
    assert.ok(input)
    await act(async () => {
      input.focus()
      input.dispatchEvent(
        new window.KeyboardEvent("keydown", {
          key: "ArrowUp",
          bubbles: true,
          cancelable: true,
        })
      )
    })
    await dom.waitForScreen(() => {
      const active = Array.from(
        document.querySelectorAll<HTMLElement>("[data-slot='command-item']")
      ).find((item) => item.getAttribute("data-selected") === "true")
      assert.match(active?.textContent ?? "", /Primero/)
    })
    await act(async () => {
      input.dispatchEvent(
        new window.KeyboardEvent("keydown", {
          key: "Enter",
          bubbles: true,
          cancelable: true,
        })
      )
    })

    assert.deepEqual(selected, ["b", "a"])
  })

  it("abre el diálogo accesible y anuncia su título", async () => {
    await dom.render(
      createElement(
        command.CommandDialog,
        {
          open: true,
          onOpenChange: () => {},
          title: "Buscar movimientos",
          description: "Encuentra un movimiento.",
        },
        createElement(
          command.Command,
          { shouldFilter: false },
          createElement(command.CommandInput, { "aria-label": "Buscar" }),
          createElement(
            command.CommandList,
            null,
            createElement(command.CommandEmpty, null, "Sin resultados")
          )
        )
      )
    )

    await dom.waitForScreen(() => {
      assert.match(document.body.textContent ?? "", /Buscar movimientos/)
      assert.ok(
        document.querySelector("[data-slot='dialog-content']"),
        "el diálogo modal no montó"
      )
    })
  })
})
