import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { PencilIcon, Trash2Icon } from "lucide-react"

import type { RecordOption } from "@/src/modules/finance/shared/components/record-options-sheet"
import { recordOptionsToRowActions } from "./record-option-actions.ts"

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
      option("archive", "Archivar", { disabled: true, quickAction: true }),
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
    assert.equal(actions[1]?.quickAction, true)
    assert.equal(actions[2]?.destructive, true)
    actions[0]?.onSelect()
    assert.deepEqual(tapped, ["edit"])
  })
})
