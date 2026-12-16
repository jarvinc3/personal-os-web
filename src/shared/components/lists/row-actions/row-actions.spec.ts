import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { PencilIcon, Trash2Icon } from "lucide-react"

import {
  swipeActionsFor,
  type RowAction,
} from "@/src/shared/components/lists/row-actions"

function action({
  id,
  label,
  extra = {},
}: {
  id: string
  label: string
  extra?: Partial<RowAction>
}): RowAction {
  return {
    id,
    label,
    icon: PencilIcon,
    onSelect: () => {},
    ...extra,
  }
}

describe("swipeActionsFor", () => {
  it("toma solo las acciones rápidas en el orden de la lista", () => {
    const quick = swipeActionsFor([
      action({ id: "edit", label: "Editar" }),
      action({
        id: "archive",
        label: "Archivar",
        extra: { quickAction: true },
      }),
      action({
        id: "delete",
        label: "Eliminar",
        extra: {
          icon: Trash2Icon,
          destructive: true,
          quickAction: true,
        },
      }),
    ])

    assert.ok(quick)
    assert.deepEqual(
      quick.map((item) => item.label),
      ["Archivar", "Eliminar"]
    )
    assert.equal(quick[1]?.destructive, true)
  })

  it("una sola acción rápida sigue siendo una fila deslizable", () => {
    const quick = swipeActionsFor([
      action({ id: "review", label: "Revisar", extra: { quickAction: true } }),
    ])

    assert.ok(quick)
    assert.equal(quick.length, 1)
  })

  it("sin acciones rápidas disponibles no hay gesto de deslizar", () => {
    assert.equal(
      swipeActionsFor([action({ id: "edit", label: "Editar" })]),
      null
    )
    assert.equal(
      swipeActionsFor([
        action({
          id: "delete",
          label: "Eliminar",
          extra: { quickAction: true, disabled: true },
        }),
      ]),
      null
    )
  })

  it("falla si la entidad marca más de dos acciones rápidas", () => {
    assert.throws(
      () =>
        swipeActionsFor([
          action({ id: "a", label: "Uno", extra: { quickAction: true } }),
          action({ id: "b", label: "Dos", extra: { quickAction: true } }),
          action({ id: "c", label: "Tres", extra: { quickAction: true } }),
        ]),
      /una o dos acciones/
    )
  })
})
