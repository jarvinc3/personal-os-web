import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { PencilIcon, Trash2Icon } from "lucide-react"

import type { RecordOption } from "@/src/modules/finance/shared/components/record-options-sheet"
import { toRowContextActions, toSwipeActions } from "./entity-actions.ts"

function option(overrides: Partial<RecordOption>): RecordOption {
  return {
    id: "edit",
    title: "Editar",
    icon: PencilIcon,
    onPress: () => {},
    ...overrides,
  }
}

describe("toRowContextActions", () => {
  it("conserva etiqueta, icono, estado y acción de cada opción", () => {
    const onPress = () => {}
    const actions = toRowContextActions([
      option({ id: "edit", title: "Editar", onPress }),
      option({
        id: "delete",
        title: "Eliminar",
        icon: Trash2Icon,
        destructive: true,
        disabled: true,
      }),
    ])

    assert.deepEqual(
      actions.map((action) => ({
        id: action.id,
        label: action.label,
        icon: action.icon,
        destructive: action.destructive,
        disabled: action.disabled,
      })),
      [
        {
          id: "edit",
          label: "Editar",
          icon: PencilIcon,
          destructive: undefined,
          disabled: undefined,
        },
        {
          id: "delete",
          label: "Eliminar",
          icon: Trash2Icon,
          destructive: true,
          disabled: true,
        },
      ]
    )
    assert.equal(actions[0]?.onSelect, onPress)
  })
})

describe("toSwipeActions", () => {
  it("toma solo las acciones rápidas y respeta el máximo de dos", () => {
    const actions = toSwipeActions([
      option({ id: "edit", title: "Editar", quickAction: true }),
      option({ id: "pause", title: "Pausar", quickAction: true }),
      option({ id: "close", title: "Cerrar", quickAction: true }),
    ])

    assert.ok(actions)
    assert.deepEqual(
      actions?.map((action) => action.id),
      ["edit", "pause"]
    )
  })

  it("acepta una sola acción rápida", () => {
    const actions = toSwipeActions([
      option({ id: "edit", title: "Editar", quickAction: true }),
    ])

    assert.ok(actions)
    assert.deepEqual(
      actions?.map((action) => action.id),
      ["edit"]
    )
  })

  it("sin acciones rápidas no hay tira para deslizar", () => {
    assert.equal(toSwipeActions([option({})]), null)
  })
})
