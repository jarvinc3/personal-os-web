import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { buildInstitutionOptions } from "./institution-options.ts"

function actionsOf() {
  const calls: string[] = []
  return {
    calls,
    actions: {
      onEdit: () => calls.push("edit"),
      onNewAccount: () => calls.push("new-account"),
      onNewCard: () => calls.push("new-card"),
      onNewLoan: () => calls.push("new-loan"),
      onArchive: () => calls.push("archive"),
      onDelete: () => calls.push("delete"),
    },
  }
}

describe("buildInstitutionOptions", () => {
  it("ofrece editar, crear productos, archivar y eliminar", () => {
    const { actions } = actionsOf()

    const options = buildInstitutionOptions({
      isCash: false,
      busy: false,
      actions,
    })

    assert.deepEqual(
      options.map((option) => option.id),
      ["edit", "new-account", "new-card", "new-loan", "archive", "delete"]
    )
    assert.equal(options.at(-1)?.destructive, true)
  })

  it("solo deja crear una cuenta en el efectivo", () => {
    const { actions } = actionsOf()

    const options = buildInstitutionOptions({
      isCash: true,
      busy: false,
      actions,
    })

    assert.deepEqual(
      options.map((option) => option.id),
      ["new-account"]
    )
  })

  it("deshabilita archivar y eliminar mientras hay trabajo en curso", () => {
    const { actions } = actionsOf()

    const options = buildInstitutionOptions({
      isCash: false,
      busy: true,
      actions,
    })

    assert.equal(
      options.find((option) => option.id === "archive")?.disabled,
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
    const options = buildInstitutionOptions({
      isCash: false,
      busy: false,
      actions,
    })

    options.find((option) => option.id === "new-card")?.onPress()

    assert.deepEqual(calls, ["new-card"])
  })
})
