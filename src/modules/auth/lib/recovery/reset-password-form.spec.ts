import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { resetPasswordSchema } from "@/src/modules/auth/lib/recovery/reset-password-form"

function issueMessages(values: { password: string; confirmPassword: string }) {
  const parsed = resetPasswordSchema.safeParse(values)

  assert.equal(parsed.success, false)
  return parsed.error?.issues.map((issue) => issue.message) ?? []
}

describe("resetPasswordSchema", () => {
  it("acepta la contraseña nueva repetida igual", () => {
    const parsed = resetPasswordSchema.parse({
      password: "Secreta123",
      confirmPassword: "Secreta123",
    })

    assert.equal(parsed.password, "Secreta123")
  })

  it("exige la misma política que el registro", () => {
    assert.deepEqual(
      issueMessages({ password: "corta", confirmPassword: "corta" }),
      [
        "La contraseña debe tener al menos 6 caracteres",
        "Debe incluir al menos una mayúscula",
        "Debe incluir al menos un número",
      ]
    )
  })

  it("avisa cuando las dos contraseñas no coinciden", () => {
    assert.deepEqual(
      issueMessages({
        password: "Secreta123",
        confirmPassword: "Secreta124",
      }),
      ["Las contraseñas no coinciden"]
    )
  })

  it("pide repetir la contraseña", () => {
    assert.deepEqual(
      issueMessages({ password: "Secreta123", confirmPassword: "" }),
      ["Repite la contraseña", "Las contraseñas no coinciden"]
    )
  })
})
