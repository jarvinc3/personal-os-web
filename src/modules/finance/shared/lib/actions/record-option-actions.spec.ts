import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { PencilIcon, Trash2Icon } from "lucide-react"

import type { RecordOption } from "@/src/modules/finance/shared/components/record-options-sheet"
import {
  recordOptionsToRowActions,
  recordOptionsToSwipeActions,
} from "./record-option-actions.ts"

function option(
  id: string,
  title: string,
  extra: Partial<RecordOption> = {}
): RecordOption {
  return {
    id,
    title,
    icon: PencilIcon,
    onPress: () => {},
    ...extra,
  }
}

describe("recordOptionsToRowActions", () => {
  it("conserva orden, etiqueta, estado y acción de la lista de la entidad", () => {
    const tapped: string[] = []
    const options: RecordOption[] = [
      option("edit", "Editar cuenta", { onPress: () => tapped.push("edit") }),
      option("archive", "Archivar", { disabled: true }),
      option("delete", "Eliminar", {
        icon: Trash2Icon,
        destructive: true,
      }),
    ]

    const actions = recordOptionsToRowActions(options)

    assert.deepEqual(
      actions.map((action) => action.label),
      ["Editar cuenta", "Archivar", "Eliminar"]
    )
    assert.equal(actions[1]?.disabled, true)
    assert.equal(actions[2]?.destructive, true)
    actions[0]?.onSelect()
    assert.deepEqual(tapped, ["edit"])
  })
})

describe("recordOptionsToSwipeActions", () => {
  it("toma solo las acciones rápidas en el orden de la lista", () => {
    const quick = recordOptionsToSwipeActions([
      option("edit", "Editar cuenta"),
      option("balance", "Ajustar saldo", { quickAction: true }),
      option("history", "Historial"),
      option("archive", "Archivar", { quickAction: true }),
    ])

    assert.ok(quick)
    assert.deepEqual(
      quick.map((action) => action.label),
      ["Ajustar saldo", "Archivar"]
    )
  })

  it("una sola acción rápida sigue siendo una fila deslizable", () => {
    const quick = recordOptionsToSwipeActions([
      option("archive", "Archivar", { quickAction: true }),
    ])

    assert.ok(quick)
    assert.equal(quick.length, 1)
  })

  it("sin acciones rápidas disponibles no hay gesto de deslizar", () => {
    assert.equal(recordOptionsToSwipeActions([option("edit", "Editar")]), null)
    assert.equal(
      recordOptionsToSwipeActions([
        option("archive", "Archivar", {
          quickAction: true,
          disabled: true,
        }),
      ]),
      null
    )
  })

  it("falla si la entidad marca más de dos acciones rápidas", () => {
    assert.throws(
      () =>
        recordOptionsToSwipeActions([
          option("a", "Uno", { quickAction: true }),
          option("b", "Dos", { quickAction: true }),
          option("c", "Tres", { quickAction: true }),
        ]),
      /una o dos acciones/
    )
  })
})
