import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { forgotPasswordSchema } from "@/src/modules/auth/lib/recovery/forgot-password-form"

describe("forgotPasswordSchema", () => {
  it("acepta un correo válido y le quita los espacios", () => {
    const parsed = forgotPasswordSchema.parse({
      email: "  ana@example.com  ",
    })

    assert.equal(parsed.email, "ana@example.com")
  })

  it("pide un correo con forma de correo", () => {
    const parsed = forgotPasswordSchema.safeParse({ email: "ana" })

    assert.equal(parsed.success, false)
    assert.equal(parsed.error?.issues[0]?.message, "Ingresa un email válido")
  })

  it("no acepta un correo vacío", () => {
    assert.equal(
      forgotPasswordSchema.safeParse({ email: "   " }).success,
      false
    )
  })
})
