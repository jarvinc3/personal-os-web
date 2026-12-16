import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { PencilIcon, Trash2Icon, UnlinkIcon } from "lucide-react"

import type { FinanceCategory } from "@/src/modules/finance/shared/types/entities.types"
import { buildCategoryOptions } from "./category-options.ts"

function category(overrides: Partial<FinanceCategory> = {}): FinanceCategory {
  return {
    id: "cat-1",
    name: "Comida",
    icon: "comida",
    color: "#AA0000",
    parentId: null,
    isSystem: false,
    type: "EXPENSE",
    createdAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  }
}

function actionsOf() {
  const calls: string[] = []
  return {
    calls,
    actions: {
      onEdit: () => calls.push("edit"),
      onUnlink: () => calls.push("unlink"),
      onDelete: () => calls.push("delete"),
    },
  }
}

describe("buildCategoryOptions", () => {
  it("ofrece editar y eliminar una categoría normal", () => {
    const { actions } = actionsOf()

    const options = buildCategoryOptions({
      category: category(),
      busy: false,
      actions,
    })

    assert.deepEqual(
      options.map((option) => option.id),
      ["edit", "delete"]
    )
    assert.deepEqual(
      options.map((option) => option.icon),
      [PencilIcon, Trash2Icon]
    )
    assert.equal(options[1]?.destructive, true)
  })

  it("agrega quitar como subcategoría cuando tiene padre", () => {
    const { actions } = actionsOf()

    const options = buildCategoryOptions({
      category: category({ parentId: "cat-parent" }),
      busy: false,
      actions,
    })

    assert.deepEqual(
      options.map((option) => option.id),
      ["edit", "unlink", "delete"]
    )
    assert.equal(options[1]?.icon, UnlinkIcon)
  })

  it("una categoría del sistema no ofrece eliminar ni quitar", () => {
    const { actions } = actionsOf()

    const options = buildCategoryOptions({
      category: category({ isSystem: true, parentId: "cat-parent" }),
      busy: false,
      actions,
    })

    assert.deepEqual(
      options.map((option) => option.id),
      ["edit"]
    )
    assert.equal(options[0]?.title, "Ver categoría")
  })

  it("deshabilita quitar y eliminar mientras hay trabajo en curso", () => {
    const { actions } = actionsOf()

    const options = buildCategoryOptions({
      category: category({ parentId: "cat-parent" }),
      busy: true,
      actions,
    })

    assert.equal(
      options.find((option) => option.id === "unlink")?.disabled,
      true
    )
    assert.equal(
      options.find((option) => option.id === "delete")?.disabled,
      true
    )
    assert.equal(
      options.find((option) => option.id === "edit")?.disabled,
      undefined
    )
  })

  it("llama a la acción de la opción elegida", () => {
    const { actions, calls } = actionsOf()
    const options = buildCategoryOptions({
      category: category(),
      busy: false,
      actions,
    })

    options.find((option) => option.id === "delete")?.onPress()

    assert.deepEqual(calls, ["delete"])
  })
})
