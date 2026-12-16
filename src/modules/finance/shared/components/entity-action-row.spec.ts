import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { PencilIcon, Trash2Icon } from "lucide-react"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { EntityActionRow } from "@/src/modules/finance/shared/components/entity-action-row"
import type { RecordOption } from "@/src/modules/finance/shared/components/record-options-sheet"

function option(overrides: Partial<RecordOption>): RecordOption {
  return {
    id: "edit",
    title: "Editar",
    icon: PencilIcon,
    onPress: () => {},
    ...overrides,
  }
}

function render(input: {
  options: RecordOption[]
  onSelectRow?: () => void
}): string {
  return renderToStaticMarkup(
    createElement(
      EntityActionRow,
      { options: input.options, onSelectRow: input.onSelectRow },
      createElement("p", null, "Fila")
    )
  )
}

describe("EntityActionRow", () => {
  it("sin acciones ni selección deja solo el contenido", () => {
    const html = render({ options: [] })

    assert.equal(html, "<p>Fila</p>")
  })

  it("con acciones sin rápidas no agrega la tira de deslizar", () => {
    const html = render({ options: [option({})] })

    assert.match(html, /Fila/)
    assert.match(html, /data-slot="context-menu-trigger"/)
    assert.doesNotMatch(html, /data-swipe-actions/)
  })

  it("con una acción rápida envuelve la fila para deslizar", () => {
    const html = render({
      options: [
        option({
          id: "delete",
          title: "Eliminar",
          icon: Trash2Icon,
          quickAction: true,
        }),
      ],
    })

    assert.match(html, /Fila/)
    assert.match(html, /data-swipe-actions/)
    assert.match(html, /Eliminar/)
  })
})
