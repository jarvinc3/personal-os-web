import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { registerFormSchema } from "./register-form.ts"

const validValues = {
  fullName: "Ana Pérez",
  email: "ana@example.com",
  password: "Password12",
  confirmPassword: "Password12",
}

describe("registerFormSchema", () => {
  it("acepta el alta con nombre, email y contraseña confirmada", () => {
    assert.equal(registerFormSchema.safeParse(validValues).success, true)
  })

  it("pide un nombre de al menos dos letras", () => {
    assert.equal(
      registerFormSchema.safeParse({ ...validValues, fullName: " A " }).success,
      false
    )
  })

  it("señala la confirmación cuando las contraseñas no coinciden", () => {
    const parsed = registerFormSchema.safeParse({
      ...validValues,
      confirmPassword: "OtraClave12",
    })

    if (parsed.success) {
      assert.fail("Esperaba un error de confirmación")
    }

    assert.deepEqual(
      parsed.error.issues.map((issue) => issue.path.join(".")),
      ["confirmPassword"]
    )
  })

  it("hereda la política de contraseña del alta", () => {
    assert.equal(
      registerFormSchema.safeParse({
        ...validValues,
        password: "Password",
        confirmPassword: "Password",
      }).success,
      false
    )
  })
})
