import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { PencilIcon, Trash2Icon } from "lucide-react"

import {
  buildMerchantDetailOptions,
  buildMerchantDetailScreenActions,
} from "./merchant-detail-options.ts"

function build(busy = false) {
  return buildMerchantDetailOptions({
    busy,
    actions: { onEdit: () => {}, onDelete: () => {} },
  })
}

describe("buildMerchantDetailOptions", () => {
  it("ofrece editar y eliminar el comercio", () => {
    const options = build()

    assert.deepEqual(
      options.map((option) => option.id),
      ["edit", "delete"]
    )
    assert.equal(options[0].icon, PencilIcon)
    assert.equal(options[1].icon, Trash2Icon)
    assert.equal(
      options.every((option) => option.quickAction === true),
      true
    )
  })

  it("deja eliminar en el grupo destructivo y lo deshabilita mientras corre", () => {
    const [edit, remove] = build(true)

    assert.equal(remove.destructive, true)
    assert.equal(remove.disabled, true)
    assert.equal(edit.destructive, undefined)
  })

  it("llama a la acción de cada opción", () => {
    const calls: string[] = []
    const options = buildMerchantDetailOptions({
      busy: false,
      actions: {
        onEdit: () => calls.push("edit"),
        onDelete: () => calls.push("delete"),
      },
    })

    for (const option of options) {
      option.onPress()
    }

    assert.deepEqual(calls, ["edit", "delete"])
  })
})

describe("buildMerchantDetailScreenActions", () => {
  it("abre la edición y pide confirmación para eliminar", () => {
    const calls: string[] = []
    const actions = buildMerchantDetailScreenActions({
      openEdit: () => calls.push("edit"),
      requestDelete: () => calls.push("delete"),
    })

    actions.onEdit()
    actions.onDelete()

    assert.deepEqual(calls, ["edit", "delete"])
  })
})
