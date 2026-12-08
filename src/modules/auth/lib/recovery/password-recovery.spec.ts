import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  isUnknownEmailCode,
  passwordResetRedirectUrl,
  resolveResetLinkState,
} from "@/src/modules/auth/lib/recovery/password-recovery"

describe("passwordResetRedirectUrl", () => {
  it("vuelve al callback con la pantalla de la contraseña nueva", () => {
    assert.equal(
      passwordResetRedirectUrl("https://app.personal-os.test"),
      "https://app.personal-os.test/auth/callback?next=%2Freset-password"
    )
  })

  it("no duplica la barra del origen", () => {
    assert.equal(
      passwordResetRedirectUrl("https://app.personal-os.test/"),
      "https://app.personal-os.test/auth/callback?next=%2Freset-password"
    )
  })
})

describe("isUnknownEmailCode", () => {
  it("reconoce el correo sin cuenta", () => {
    assert.equal(isUnknownEmailCode("user_not_found"), true)
  })

  it("no confunde otro error con un correo sin cuenta", () => {
    assert.equal(isUnknownEmailCode("over_email_send_rate_limit"), false)
    assert.equal(isUnknownEmailCode(undefined), false)
    assert.equal(isUnknownEmailCode(null), false)
  })
})

describe("resolveResetLinkState", () => {
  it("espera mientras se comprueba la sesión", () => {
    assert.equal(
      resolveResetLinkState({
        isLoading: true,
        hasError: false,
        hasSession: false,
      }),
      "checking"
    )
  })

  it("abre el formulario cuando el enlace dejó la sesión", () => {
    assert.equal(
      resolveResetLinkState({
        isLoading: false,
        hasError: false,
        hasSession: true,
      }),
      "ready"
    )
  })

  it("da el enlace por vencido cuando no hay sesión", () => {
    assert.equal(
      resolveResetLinkState({
        isLoading: false,
        hasError: false,
        hasSession: false,
      }),
      "expired"
    )
  })

  it("da el enlace por vencido cuando la comprobación falla", () => {
    assert.equal(
      resolveResetLinkState({
        isLoading: false,
        hasError: true,
        hasSession: false,
      }),
      "expired"
    )
  })
})
