import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  isArchitectureEnvironmentAllowed,
  resolveArchitectureAccess,
} from "./architecture-access.ts"

describe("isArchitectureEnvironmentAllowed", () => {
  it("permite local y preview", () => {
    assert.equal(isArchitectureEnvironmentAllowed(undefined), true)
    assert.equal(isArchitectureEnvironmentAllowed("preview"), true)
    assert.equal(isArchitectureEnvironmentAllowed("development"), true)
  })

  it("apaga la galería en producción", () => {
    assert.equal(isArchitectureEnvironmentAllowed("production"), false)
  })
})

describe("resolveArchitectureAccess", () => {
  const ADMIN = "ADMIN"

  it("responde 404 en producción aunque la sesión sea ADMIN", () => {
    assert.equal(
      resolveArchitectureAccess({
        isProduction: true,
        hasSession: true,
        role: ADMIN,
      }),
      "not-found"
    )
  })

  it("manda al login cuando no hay sesión", () => {
    assert.equal(
      resolveArchitectureAccess({
        isProduction: false,
        hasSession: false,
        role: null,
      }),
      "unauthenticated"
    )
  })

  it("oculta la galería a un USER", () => {
    assert.equal(
      resolveArchitectureAccess({
        isProduction: false,
        hasSession: true,
        role: "USER",
      }),
      "not-found"
    )
  })

  it("oculta la galería si el API no publica rol", () => {
    assert.equal(
      resolveArchitectureAccess({
        isProduction: false,
        hasSession: true,
        role: null,
      }),
      "not-found"
    )
  })

  it("deja pasar a un ADMIN fuera de producción", () => {
    assert.equal(
      resolveArchitectureAccess({
        isProduction: false,
        hasSession: true,
        role: ADMIN,
      }),
      "allowed"
    )
  })
})
