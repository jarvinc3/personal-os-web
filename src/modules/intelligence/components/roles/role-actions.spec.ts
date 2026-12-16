import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { buildRoleActions } from "@/src/modules/intelligence/components/roles/role-actions"

describe("buildRoleActions", () => {
  it("ofrece los tres roles con el actual deshabilitado", () => {
    const actions = buildRoleActions({
      selectedRole: "CONTRIBUTOR",
      disabled: false,
      onSelectRole: () => {},
    })

    assert.deepEqual(
      actions.map((action) => action.label),
      ["Usuario", "Colaborador", "Administrador"]
    )
    assert.equal(
      actions.find((action) => action.label === "Colaborador")?.disabled,
      true
    )
    assert.equal(actions.filter((action) => action.quickAction).length, 0)
  })

  it("deshabilita todos los roles mientras hay un cambio en curso", () => {
    const actions = buildRoleActions({
      selectedRole: "USER",
      disabled: true,
      onSelectRole: () => {},
    })

    assert.equal(
      actions.every((action) => action.disabled),
      true
    )
  })

  it("entrega el rol elegido al confirmar", () => {
    const selected: string[] = []
    const actions = buildRoleActions({
      selectedRole: "USER",
      disabled: false,
      onSelectRole: (role) => selected.push(role),
    })

    actions[2]?.onSelect()

    assert.deepEqual(selected, ["ADMIN"])
  })
})
