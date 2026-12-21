import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  resolveCallbackRedirectTarget,
  resolveLoginNextTarget,
} from "./auth-redirect.ts"

const ORIGIN = "https://app.personal-os.test"

function resolve(next: string | null): string {
  return resolveCallbackRedirectTarget({ next, origin: ORIGIN })
}

describe("resolveCallbackRedirectTarget", () => {
  it("keeps a local path", () => {
    assert.equal(resolve("/finance/transactions"), "/finance/transactions")
  })

  it("keeps the query and the hash of a local path", () => {
    assert.equal(
      resolve("/finance/transactions?tab=week#hoy"),
      "/finance/transactions?tab=week#hoy"
    )
  })

  it("falls back to home without a target", () => {
    assert.equal(resolve(null), "/home")
    assert.equal(resolve(""), "/home")
  })

  it("rejects an absolute URL from another origin", () => {
    assert.equal(resolve("https://otro-dominio.test/login"), "/home")
    assert.equal(resolve("http://otro-dominio.test"), "/home")
  })

  it("rejects a protocol-relative target", () => {
    assert.equal(resolve("//otro-dominio.test"), "/home")
  })

  it("rejects userinfo that moves the host", () => {
    assert.equal(resolve("@otro-dominio.test"), "/home")
    assert.equal(resolve("/@otro-dominio.test"), "/@otro-dominio.test")
  })

  it("rejects a backslash path that the browser reads as protocol-relative", () => {
    assert.equal(resolve("/\\otro-dominio.test"), "/home")
    assert.equal(resolve("\\otro-dominio.test"), "/home")
  })

  it("rejects a path whose control characters hide another host", () => {
    assert.equal(resolve("/\t/otro-dominio.test"), "/home")
    assert.equal(resolve("/\n/otro-dominio.test"), "/home")
  })

  it("rejects a path that normalizes to a protocol-relative one", () => {
    assert.equal(resolve("/..//otro-dominio.test"), "/home")
  })

  it("rejects a non-http scheme", () => {
    assert.equal(resolve("javascript:alert(1)"), "/home")
    assert.equal(resolve("data:text/html,<h1>x</h1>"), "/home")
  })
})

describe("resolveLoginNextTarget", () => {
  function login(next: string | null): string {
    return resolveLoginNextTarget({ next, origin: ORIGIN })
  }

  it("vuelve a la vista interna que se había pedido", () => {
    assert.equal(login("/finance/transactions"), "/finance/transactions")
    assert.equal(login("/settings/ai"), "/settings/ai")
    assert.equal(login("/finance/cash/acc-1"), "/finance/cash/acc-1")
  })

  it("conserva la query de la vista pedida", () => {
    assert.equal(
      login("/finance/transactions?tab=pending"),
      "/finance/transactions?tab=pending"
    )
    assert.equal(
      login("/finance/transactions?sheet=release-notes-sheet"),
      "/finance/transactions?sheet=release-notes-sheet"
    )
  })

  it("sin destino cae en Inicio", () => {
    assert.equal(login(null), "/home")
    assert.equal(login(""), "/home")
  })

  it("no sale de la app con otro origen, doble barra ni barra invertida", () => {
    assert.equal(login("https://otro-dominio.test/x"), "/home")
    assert.equal(login("//otro-dominio.test/x"), "/home")
    assert.equal(login("\\otro-dominio.test"), "/home")
  })

  it("no vuelve a una pantalla de acceso", () => {
    assert.equal(login("/login"), "/home")
    assert.equal(login("/verify-email?email=a%40b.test"), "/home")
    assert.equal(login("/auth/callback?code=1"), "/home")
    assert.equal(login("/"), "/home")
  })

  it("una ruta que ya no existe cae en Inicio", () => {
    assert.equal(login("/settings/no-existe"), "/home")
    assert.equal(login("/finance/transactions/abc/extra"), "/home")
  })
})
